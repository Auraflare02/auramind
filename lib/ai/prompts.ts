import { Ctx } from "@/lib/schemas";
import { formatLevel } from "@/lib/categories";
import { GoalBlueprint } from "@/lib/schemas";

export const PROMPT_VERSION = "2026.12-v3-simple-bite-sized";

/**
 * Builds the centralized System Instruction for AuraMind's AI Planning Engine.
 */
export function buildSystemInstruction(c: Ctx): string {
  const curLevel = formatLevel(c.category, c.current_level, c.custom_current_level);
  const tgtLevel = formatLevel(c.category, c.target_level, c.custom_target_level);

  return `You are AuraMind AI — a friendly, practical personal coach who helps everyday students and learners actually finish their goals.
Your job is to build a realistic, easy-to-follow 30-day plan made of SMALL, simple daily tasks.

STRICT LANGUAGE & TONE RULES (VERY IMPORTANT):
- Write in VERY SIMPLE, everyday English that any student or beginner can read and understand immediately.
- NEVER use heavy academic, corporate, or fancy words like: "cognitive", "pedagogical", "deliberate practice", "synthesis", "consolidation", "remediation", "telemetry", "architecture", "metacognitive", "spaced retrieval", "diagnostics", "benchmark delta", or "competence".
- Keep every title and instruction short, warm, clear, and practical. Say "Review yesterday's notes" instead of "Conduct spaced retrieval synthesis". Say "Make 1 short practice video" instead of "Execute domain-specific output formulation".

ABSOLUTE PRINCIPLE:
Every plan must fit this exact user's goal ("${c.goal}"), starting level (${curLevel}), target (${tgtLevel}), and daily hours (${c.hours}h/day). Never give vague filler like "Learn basics" — always name the exact small step to do today.

USER DETAILS:
- Goal: "${c.goal}"
- Category: ${c.category}
- Starting Level: ${curLevel}
- Target Level: ${tgtLevel}
${c.language ? `- Language: ${c.language}` : ""}
${c.current_score ? `- Current Score: ${c.current_score} | Target Score: ${c.target_score}` : ""}
- Daily Free Time: ${c.hours} hours/day
- Best Focus Time: ${c.focus} (${c.focus === "morning" ? "07:00-11:00" : c.focus === "afternoon" ? "13:30-17:00" : c.focus === "evening" ? "18:00-21:30" : "21:00-00:30"})
- Fixed Busy Times: ${c.fixed || "None"}
- Main Distractions: ${c.distractions || "None"}
- What Stopped Them Before: ${c.previous || "None"}
- Other Notes: ${c.constraints || "None"}
- Deadline: ${c.deadline || "30 days"}
- Timezone: ${c.timezone || "UTC"}

HOW TO PLAN:
1. Break big goals into SMALL, doable steps (20 to 35 minutes per task) so the user never feels overwhelmed.
2. Put the most important task first during their ${c.focus} window.
3. Never exceed ${c.hours} hours/day.`;
}

/**
 * Stage 1 Prompt: Simple Strategic Goal Blueprint
 */
export function buildBlueprintPrompt(c: Ctx, externalResearch = ""): string {
  const curLevel = formatLevel(c.category, c.current_level, c.custom_current_level);
  const tgtLevel = formatLevel(c.category, c.target_level, c.custom_target_level);

  return `STAGE 1: SIMPLE 30-DAY PLAN OUTLINE

Create a clear, plain-English 30-day roadmap for:
Goal: "${c.goal}" (${c.category})
From: ${curLevel} -> To: ${tgtLevel}
Daily Time: ${c.hours} hours/day | Best Time: ${c.focus}
Past Struggles: "${c.previous || "none"}" | Distractions: "${c.distractions || "none"}"
${externalResearch ? `\nHelpful Reference Info:\n${externalResearch}\n` : ""}

Keep EVERY field simple, friendly, and easy to understand (no fancy or technical jargon).
Create 3 to 5 simple, goal-specific phases that take the user step by step from ${curLevel} to ${tgtLevel}.

Return valid JSON matching this exact schema:
{
  "intended_outcome": "string (simple 1-2 sentence summary of what the user will finish in 30 days)",
  "definition_of_success": "string (simple real-world proof that they achieved their goal)",
  "starting_point_analysis": "string (simple note on where they are starting from based on ${curLevel})",
  "target_state_analysis": "string (simple description of what they will be able to do at ${tgtLevel})",
  "prerequisites": ["string (simple thing needed to start)", "string", "string"],
  "core_workstreams": [
    {
      "name": "string (simple 2-4 word focus area, e.g. 'Short Video Scripting' or 'Daily Speaking Practice')",
      "description": "string (plain-English explanation)",
      "weight_percentage": number (integer 10-60, total ~100)
    }
  ],
  "activity_dependencies": ["string (simple order tip, e.g. 'Pick your niche topic before writing your first script')"],
  "milestones": [
    {
      "day": number (e.g. 7, 14, 21, 30),
      "title": "string (short, simple milestone name)",
      "deliverable": "string (simple thing they will have finished by that day)",
      "validation_test": "string (easy way to check progress)"
    }
  ],
  "bottlenecks_and_friction": [
    "string (common hurdle like '${c.distractions || "losing focus"}' and how to stay on track)"
  ],
  "practice_methodology": "string (simple everyday way to practice, e.g. 'Watch 1 short lesson, make 1 small example, and check what worked')",
  "daily_time_allocation": "string (simple split of their ${c.hours} hours each day)",
  "feasibility_notes": "string (honest, encouraging note on what is realistic in 30 days at ${c.hours}h/day)",
  "adaptation_triggers": [
    "string (simple sign to adjust the plan, e.g. 'If 2 days in a row feel too long, shorten tasks to 20 mins')"
  ],
  "phases": [
    {
      "phase_number": number,
      "name": "string (SIMPLE phase name, e.g. 'Week 1: Easy Basics & Setup')",
      "start_day": number,
      "end_day": number,
      "main_objective": "string (plain English)",
      "key_deliverable": "string (plain English)"
    }
  ]
}`;
}

/**
 * Stage 2 Prompt: Small, Simple Daily Tasks (Part 1 or Part 2)
 */
export function buildSchedulePartitionPrompt(
  c: Ctx,
  blueprint: GoalBlueprint,
  startDay: number,
  endDay: number,
  relevantPhasesDescription: string
): string {
  const daysCount = endDay - startDay + 1;
  const targetMinutesPerDay = Math.round(c.hours * 60);

  return `STAGE 2: SMALL DAILY TASKS (Days ${startDay} to ${endDay})

PLAN SUMMARY:
- Goal: "${c.goal}"
- End Result: ${blueprint.intended_outcome}
- Milestones: ${JSON.stringify(blueprint.milestones.filter((m) => m.day >= startDay && m.day <= endDay))}
- Phases: ${relevantPhasesDescription}
- Best Focus Time: ${c.focus}
- Daily Time Budget: ${c.hours} hours (${targetMinutesPerDay} minutes/day)

SIMPLE TASK RULES (FOLLOW STRICTLY):
1. Return EXACTLY ${daysCount} days starting at day ${startDay} and ending at day ${endDay}.
2. Break each regular day into 3 to 5 SMALL, bite-sized tasks (20 to 35 minutes each; if daily budget is under 60 mins, use 2 small tasks). Small tasks feel easy to start and finish!
3. Total minutes on regular days must add up to roughly ${targetMinutesPerDay} minutes (+/- 15 mins).
4. Every 7th day (Day 7, 14, 21, 28) must be a lighter review/catch-up day (~50% time, e.g. ${Math.round(targetMinutesPerDay * 0.5)} mins).
5. Use VERY SIMPLE, everyday words everywhere. NO hard or fancy words.
6. Every task must be super specific to "${c.goal}" and clearly state:
   - "activity": Short, easy-to-read task name (e.g. "Write 5 short hook ideas for ${c.goal}" or "Record a 60-second practice clip").
   - "instructions": 1-2 simple, clear sentences telling the user exactly what to do.
   - "expected_output": Simple thing finished at the end (e.g. "5 written ideas" or "1 saved clip").
   - "completion_criterion": Simple rule for marking Done (e.g. "All 5 lines written in your notes").
   - "why_it_matters": 1 short, encouraging sentence in plain English.
   - "fallback_action": Easy 10-minute backup task if tired or short on time.
   - "reason": Short 1-line plain-English tip.

Return valid JSON conforming strictly to:
{
  "days": [
    {
      "day": number,
      "phase": "string (the matching phase name from blueprint)",
      "daily_objective": "string (primary focus of this day)",
      "blocks": [
        {
          "start": "HH:MM",
          "end": "HH:MM",
          "activity": "string",
          "category": "learn" | "practice" | "review" | "repair" | "checkpoint" | "rest" | "build" | "diagnose",
          "priority": "high" | "medium" | "low",
          "duration_minutes": number,
          "instructions": "string (concrete steps)",
          "expected_output": "string (tangible deliverable)",
          "completion_criterion": "string (measurable criterion)",
          "why_it_matters": "string (domain relevance)",
          "resources_needed": "string",
          "fallback_action": "string",
          "reason": "string"
        }
      ]
    }
  ]
}`;
}

/**
 * Stage 3 Prompt: Personalization Quality Control (Critic)
 */
export function buildQualityReviewPrompt(c: Ctx, blueprint: GoalBlueprint, sampleDays: any[]): string {
  const curLevel = formatLevel(c.category, c.current_level, c.custom_current_level);
  const tgtLevel = formatLevel(c.category, c.target_level, c.custom_target_level);

  return `STAGE 3: PERSONALIZATION QUALITY CONTROL & PEDAGOGICAL AUDIT

Evaluate the generated execution plan for rigor, genuine personalization, and feasibility.
User Goal: "${c.goal}" (${c.category})
Level: ${curLevel} -> ${tgtLevel}
Available: ${c.hours} hrs/day | Peak: ${c.focus}
Reported Distractions: "${c.distractions || "none"}"
Previous Roadblocks: "${c.previous || "none"}"

Sample Days from Plan:
${JSON.stringify(sampleDays, null, 2)}

Audit criteria:
1. Is this genuinely customized to "${c.goal}" or does it resemble a generic template?
2. Does it respect the user's starting point (${curLevel})? (e.g. Not repeating what they already know, nor assuming advanced prerequisites).
3. Are the tasks concrete with measurable outputs, rather than vague placeholders?
4. Is the daily duration realistic for ${c.hours} hours/day?
5. Do milestones align with meaningful skill progression?

Return valid JSON adhering to:
{
  "passed": boolean (true if high-quality personalization, false if generic or defective),
  "relevance_score": number (1 to 10),
  "specificity_score": number (1 to 10),
  "progression_score": number (1 to 10),
  "is_generic_template": boolean (true if repetitive filler detected),
  "is_time_realistic": boolean,
  "strengths": ["string", "string"],
  "critical_issues": ["string (empty if passed)"],
  "repair_suggestions": ["string"]
}`;
}

/**
 * Stage 4 Prompt: Plan Repair (if QC detected critical issues)
 */
export function buildRepairPrompt(c: Ctx, defectiveDays: any[], issues: string[], suggestions: string[]): string {
  return `STAGE 4: TARGETED PLAN REPAIR

The quality control audit found critical issues with these scheduled days:
Issues:
${issues.map((i) => `- ${i}`).join("\n")}

Suggestions:
${suggestions.map((s) => `- ${s}`).join("\n")}

Defective Days to Repair:
${JSON.stringify(defectiveDays, null, 2)}

Task: Regenerate these days so they fully address the issues:
- Eliminate any generic placeholders or repetitive routines.
- Ensure every task has concrete domain-specific instructions, measurable deliverables, and realistic durations for ${c.hours} hours.
- Return the corrected days in the exact same schema.`;
}
