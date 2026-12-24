import { z } from "zod";
import { db, ok, maybeOk } from "@/lib/db";
import { J, guard, isAdmin, isUuid, generateRequestCode } from "@/lib/http";
import { Ctx, Plan } from "@/lib/schemas";
import { isGeminiConfigured } from "@/lib/ai/config";
import { synthesizePersonalizedPlan } from "@/lib/ai/planner";
import { researchGoal } from "@/lib/gemini";
import { fallbackPlan } from "@/lib/fallback";
import { searchTavily } from "@/lib/tavily";
import { deleteGoalCascade, isGoalFrozen } from "@/lib/supabase/auth-guard";
import { getAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

export const GET = guard(async (req) => {
  if (!isAdmin(req)) {
    return J({ error: "Unauthorized: Invalid or missing AURAMIND_ADMIN_KEY." }, 401);
  }

  const client = db();
  const res = await client
    .from("requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const requests = ok(res) || [];

  let users: Array<{
    id: string;
    full_name: string | null;
    email: string | null;
    username: string | null;
    auramind_id: string | null;
  }> = [];

  try {
    const admin = getAdminClient();
    const { data: profileRows } = await admin
      .from("profiles")
      .select("id, full_name, email, username, auramind_id")
      .order("created_at", { ascending: false })
      .limit(200);
    if (profileRows) users = profileRows;
  } catch {
    // Non-blocking if profiles table unavailable
  }

  const userMap = new Map(users.map((u) => [u.id, u]));
  const enrichedRequests = requests.map((r: any) => {
    const owner = r.user_id ? userMap.get(r.user_id) : undefined;
    return {
      ...r,
      is_frozen: isGoalFrozen(r),
      owner_name: owner?.full_name || null,
      owner_email: owner?.email || null,
      owner_auramind_id: owner?.auramind_id || null,
    };
  });

  return J({ requests: enrichedRequests, users });
});

const CreateForUserSchema = z.object({
  action: z.literal("create_for_user"),
  target_user: z.string().trim().min(1, "Select or enter a target user (ID, email, username, or AM-ID)."),
  goal: z.string().trim().min(5, "Goal title must be at least 5 characters.").max(300),
  category: z.string().trim().min(1).max(60).default("other"),
  hours: z.coerce.number().min(0.5).max(16).default(2),
  focus: z.enum(["morning", "afternoon", "evening", "night"]).default("morning"),
  current_level: z.string().trim().min(1).max(80).default("beginner"),
  target_level: z.string().trim().min(1).max(80).default("intermediate"),
  auto_generate_plan: z.boolean().default(true),
  release_immediately: z.boolean().default(true),
});

export const POST = guard(async (req) => {
  if (!isAdmin(req)) {
    return J({ error: "Unauthorized: Invalid or missing AURAMIND_ADMIN_KEY." }, 401);
  }

  const body = await req.json().catch(() => null);

  // ACTION: CREATE & ASSIGN GOAL FOR A USER
  if (body?.action === "create_for_user") {
    const parsedCreate = CreateForUserSchema.safeParse(body);
    if (!parsedCreate.success) {
      return J(
        { error: "Invalid goal assignment payload.", details: parsedCreate.error.issues },
        400
      );
    }

    const input = parsedCreate.data;
    const admin = getAdminClient();
    const targetRaw: string = input.target_user.trim();
    let targetUserId: string | null = null;
    let targetLabel = targetRaw;

    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetRaw)) {
      targetUserId = targetRaw;
      const { data: p } = await admin.from("profiles").select("email, full_name").eq("id", targetRaw).maybeSingle();
      if (p) targetLabel = p.email || p.full_name || targetRaw;
    } else if (targetRaw.includes("@")) {
      const { data: p } = await admin.from("profiles").select("id, email, full_name").ilike("email", targetRaw).maybeSingle();
      if (p?.id) {
        targetUserId = p.id;
        targetLabel = p.email || p.full_name || targetRaw;
      }
    } else if (/^AM-/i.test(targetRaw)) {
      const { data: p } = await admin.from("profiles").select("id, email, full_name").ilike("auramind_id", targetRaw).maybeSingle();
      if (p?.id) {
        targetUserId = p.id;
        targetLabel = p.email || p.full_name || targetRaw;
      }
    } else {
      const { data: p } = await admin.from("profiles").select("id, email, full_name").ilike("username", targetRaw.replace(/^@/, "")).maybeSingle();
      if (p?.id) {
        targetUserId = p.id;
        targetLabel = p.email || p.full_name || targetRaw;
      }
    }

    if (!targetUserId) {
      return J(
        { error: `No user found matching "${targetRaw}". Verify the user's email, username, AM-ID, or UUID.` },
        404
      );
    }

    const ctx = Ctx.parse({
      goal: input.goal,
      category: input.category,
      hours: input.hours,
      focus: input.focus,
      current_level: input.current_level,
      target_level: input.target_level,
      timezone: "Asia/Kolkata",
    });

    const nowIso = new Date().toISOString();
    const requestCode = generateRequestCode();
    let plan: Plan | null = null;
    let planSource: "ai" | "demo" | null = null;
    let researchData: any = null;

    if (input.auto_generate_plan) {
      if (isGeminiConfigured()) {
        try {
          const synth = await synthesizePersonalizedPlan(ctx);
          plan = synth.plan;
          planSource = "ai";
          researchData = {
            summary: `${synth.blueprint.intended_outcome}\n\nSuccess Definition: ${synth.blueprint.definition_of_success}`,
            blueprint: synth.blueprint,
            requirements: synth.blueprint.core_workstreams.map((w) => `${w.name}: ${w.description}`),
            prerequisites: synth.blueprint.prerequisites,
            common_bottlenecks: synth.blueprint.bottlenecks_and_friction,
            strategy: synth.blueprint.intended_outcome,
            quality_review: synth.qualityReview,
          };
        } catch (err) {
          console.warn("[admin create_for_user] Gemini fallback:", err);
        }
      }
      if (!plan) {
        plan = fallbackPlan(ctx);
        planSource = "demo";
        researchData = {
          summary: `Admin-assigned structured plan for "${ctx.goal}".`,
          requirements: ["Daily deliberate practice", "Scheduled check-ins"],
          prerequisites: ["Dedicated daily focus window"],
          common_bottlenecks: ["Consistency drop in Week 2"],
          strategy: `${ctx.hours}h/day during ${ctx.focus} window.`,
        };
      }
    }

    const status = plan && input.release_immediately ? "ready" : plan ? "review" : "pending";
    const client = db();
    const insertRes = await client
      .from("requests")
      .insert({
        request_code: requestCode,
        user_id: targetUserId,
        status,
        category: ctx.category,
        current_level: ctx.current_level,
        target_level: ctx.target_level,
        timezone: ctx.timezone || "Asia/Kolkata",
        context: ctx,
        research: researchData?.summary || null,
        research_data: researchData,
        plan,
        plan_source: planSource,
        ready_at: status === "ready" ? nowIso : null,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select("*")
      .single();

    const created = ok(insertRes);
    return J(
      {
        ok: true,
        request: created,
        message: `Goal "${input.goal}" created and assigned to ${targetLabel}.`,
      },
      201
    );
  }

  const actionSchema = z.object({
    id: z.string(),
    action: z.enum([
      "research",
      "save_research",
      "generate_plan",
      "research_and_plan",
      "release",
      "archive",
      "freeze_goal",
      "unfreeze_goal",
      "delete_goal",
    ]),
    research_data: z.any().optional(),
    custom_plan: z.any().optional(),
    reason: z.string().max(300).optional(),
  });

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success || !isUuid(parsed.data.id)) {
    return J({ error: "Invalid admin action payload." }, 400);
  }

  const { id, action, research_data, custom_plan, reason } = parsed.data;
  const client = db();

  // 1. Fetch current request record
  const fetchRes = await client.from("requests").select("*").eq("id", id).maybeSingle();
  const r = maybeOk(fetchRes);

  if (!r) {
    return J({ error: `Goal request ${id} not found.` }, 404);
  }

  if (action === "delete_goal") {
    await deleteGoalCascade(id);
    return J({ ok: true, id, message: "Goal permanently deleted." });
  }

  const nowIso = new Date().toISOString();
  const ctx = Ctx.parse(r.context);

  // Helper to atomically update and verify affected row
  const updateRequest = async (updates: Record<string, any>) => {
    const res = await client
      .from("requests")
      .update({ ...updates, updated_at: nowIso })
      .eq("id", id)
      .select("id, status, ready_at, plan_source, context")
      .maybeSingle();

    const updated = ok(res);
    if (!updated) {
      throw new Error(`Failed to update request ${id}. No rows affected.`);
    }
    return updated;
  };

  // ACTION: FREEZE / UNFREEZE GOAL
  if (action === "freeze_goal") {
    await updateRequest({
      context: {
        ...(r.context || {}),
        is_frozen: true,
        frozen_at: nowIso,
        frozen_reason: reason?.trim() || "Frozen by administrator",
      },
    });
    return J({ ok: true, is_frozen: true, message: "Goal frozen. User edits, check-ins, and timer actions are locked." });
  }

  if (action === "unfreeze_goal") {
    await updateRequest({
      context: {
        ...(r.context || {}),
        is_frozen: false,
        frozen_at: null,
        frozen_reason: null,
      },
    });
    return J({ ok: true, is_frozen: false, message: "Goal unfrozen and restored to active access." });
  }

  // ACTION: ARCHIVE
  if (action === "archive") {
    await updateRequest({ status: "archived" });
    return J({ ok: true, status: "archived" });
  }

  // ACTION: RELEASE TO USER
  if (action === "release") {
    if (!r.plan || !r.plan.days || r.plan.days.length !== 30) {
      return J(
        {
          error: "Cannot release: A complete 30-day timetable must be generated and saved before release.",
        },
        409
      );
    }

    const updated = await updateRequest({
      status: "ready",
      ready_at: nowIso,
    });

    return J({
      ok: true,
      message: "Goal successfully released to user.",
      status: updated.status,
      ready_at: updated.ready_at,
    });
  }

  // ACTION: SAVE RESEARCH
  if (action === "save_research") {
    if (!research_data) {
      return J({ error: "research_data is required." }, 400);
    }
    await updateRequest({
      research_data,
      research: research_data.summary || r.research,
    });
    return J({ ok: true, message: "Research notes saved successfully." });
  }

  // ACTION: AI RESEARCH ONLY
  if (action === "research") {
    let externalEvidence = "";
    try {
      const searchResults = await searchTavily(`${ctx.goal} ${ctx.category} deliberate practice learning curve`);
      if (searchResults.length) {
        externalEvidence = searchResults.map((s) => `Title: ${s.title}\nContent: ${s.content}`).join("\n\n");
      }
    } catch (e) {
      console.warn("[admin] Tavily search skipped:", e);
    }

    let generatedResearch;
    if (isGeminiConfigured()) {
      try {
        generatedResearch = await researchGoal(ctx, externalEvidence);
      } catch (e) {
        console.error("[admin] Gemini research failed:", e);
      }
    }

    if (!generatedResearch) {
      generatedResearch = {
        summary: `Pedagogical breakdown for ${ctx.goal}. Emphasizes progressive transition from foundation mechanics to deliberate challenge sets and realistic application.`,
        requirements: ["Master core terminology and syntax", "Daily spaced retrieval exercises", "Consistent error-log diagnostics"],
        prerequisites: ["Baseline conceptual literacy", "Daily dedicated focus window"],
        common_bottlenecks: ["Cognitive overload in week 2", "Inconsistent recovery / fatigue", "Distraction during unguided practice"],
        strategy: "Use 25-45 minute deliberate practice intervals with immediate reflection check-ins after each block.",
        sources: ["Spaced Retrieval & Cognitive Load Principles"],
      };
    }

    await updateRequest({
      status: "researching",
      research_data: generatedResearch,
      research: generatedResearch.summary,
    });

    return J({ ok: true, research_data: generatedResearch });
  }

  // ACTION: GENERATE PLAN (OR COMBINED RESEARCH & PLAN)
  if (action === "generate_plan" || action === "research_and_plan") {
    let currentResearchSummary = r.research_data?.summary || r.research;
    let researchData = r.research_data;

    // Run research if needed
    if (!currentResearchSummary || action === "research_and_plan") {
      let externalEvidence = "";
      try {
        const searchResults = await searchTavily(`${ctx.goal} curriculum milestones deliberate practice`);
        if (searchResults.length) {
          externalEvidence = searchResults.map((s) => `Title: ${s.title}\nContent: ${s.content}`).join("\n\n");
        }
      } catch (err) {
        console.warn("[admin] Tavily skipped:", err);
      }

      if (isGeminiConfigured()) {
        try {
          researchData = await researchGoal(ctx, externalEvidence);
          currentResearchSummary = researchData.summary;
        } catch (e) {
          console.warn("[admin] Gemini research error:", e);
        }
      }

      if (!researchData) {
        researchData = {
          summary: `Curriculum progression for ${ctx.goal}. Balances foundation acquisition with application drills.`,
          requirements: ["Daily deliberate practice", "Error log diagnosis", "Checkpoint testing"],
          prerequisites: ["Fundamental literacy in domain"],
          common_bottlenecks: ["Passive consumption without active recall", "Distraction intervals"],
          strategy: "30-day phased ramp: Days 1-7 Foundation, 8-15 Deliberate Practice, 16-22 Application, 23-27 Error Repair, 28-30 Consolidation.",
          sources: ["Learning Science Standards"],
        };
        currentResearchSummary = researchData.summary;
      }
    }

    let plan: Plan;
    let planSource: "ai" | "demo" = "ai";

    if (custom_plan) {
      plan = Plan.parse(custom_plan);
      planSource = "ai";
    } else if (isGeminiConfigured()) {
      try {
        const synthRes = await synthesizePersonalizedPlan(ctx, { externalResearch: currentResearchSummary || "" });
        plan = synthRes.plan;
        researchData = {
          summary: `${synthRes.blueprint.intended_outcome}\n\nSuccess Definition: ${synthRes.blueprint.definition_of_success}`,
          blueprint: synthRes.blueprint,
          requirements: synthRes.blueprint.core_workstreams.map((w) => `${w.name}: ${w.description}`),
          prerequisites: synthRes.blueprint.prerequisites,
          common_bottlenecks: synthRes.blueprint.bottlenecks_and_friction,
          strategy: synthRes.blueprint.intended_outcome,
          quality_review: synthRes.qualityReview,
        };
        currentResearchSummary = researchData.summary;
        planSource = "ai";
      } catch (err: any) {
        console.error("[admin] Gemini plan generation failed:", err);
        return J({ error: `Gemini AI Generation Failed: ${err.message || err}. Please try again.` }, 502);
      }
    } else {
      plan = fallbackPlan(ctx);
      planSource = "demo";
    }

    // Persist to Supabase and transition status to 'review'
    await updateRequest({
      status: "review",
      research_data: researchData,
      research: currentResearchSummary,
      plan,
      plan_source: planSource,
    });

    return J({
      ok: true,
      status: "review",
      plan_source: planSource,
      plan_preview: {
        goal_summary: plan.goal_summary,
        total_days: plan.days.length,
        first_day: plan.days[0],
      },
    });
  }

  return J({ error: "Unsupported action." }, 400);
});
