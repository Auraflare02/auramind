import { Ctx, Plan, Day, Block } from "./schemas";
import { formatLevel } from "./categories";

export const PHASES = [
  "Getting Started & Easy Basics",
  "Daily Step-by-Step Practice",
  "Small Real-World Projects",
  "Fixing Weak Spots",
  "Final Review & Confidence Check",
];

export const phaseOf = (d: number): string =>
  d <= 7 ? PHASES[0] : d <= 15 ? PHASES[1] : d <= 22 ? PHASES[2] : d <= 27 ? PHASES[3] : PHASES[4];

const START_TIMES: Record<string, number> = {
  morning: 7 * 60, // 07:00
  afternoon: 13 * 60 + 30, // 13:30
  evening: 18 * 60, // 18:00
  night: 20 * 60 + 30, // 20:30
};

const hm = (minutes: number): string => {
  const norm = ((minutes % 1440) + 1440) % 1440;
  const h = String(Math.floor(norm / 60)).padStart(2, "0");
  const m = String(norm % 60).padStart(2, "0");
  return `${h}:${m}`;
};

const formatDate = (date: Date): string => {
  return date.toISOString().split("T")[0];
};

const getDayName = (date: Date): string => {
  return date.toLocaleDateString("en-US", { weekday: "short" });
};

export function fallbackPlan(c: Ctx, startDate?: Date): Plan {
  const baseDate = startDate ? new Date(startDate) : new Date(Date.now() + 864e5);
  const curLevelStr = formatLevel(c.category, c.current_level, c.custom_current_level);
  const tgtLevelStr = formatLevel(c.category, c.target_level, c.custom_target_level);

  const days: Day[] = Array.from({ length: 30 }, (_, i) => {
    const d = i + 1;
    const dayDate = new Date(baseDate.getTime() + (d - 1) * 864e5);
    const dayLabel = `Day ${d} (${getDayName(dayDate)})`;
    const calendarDate = formatDate(dayDate);
    const phase = phaseOf(d);
    const isLightDay = d % 7 === 0;

    // Daily study time split into small, easy-to-start tasks (20-35 mins each)
    const targetMins = Math.round((isLightDay ? Math.max(0.5, c.hours * 0.5) : c.hours) * 60);
    const blockCount = Math.max(1, Math.min(5, Math.round(targetMins / 30)));
    const blockDuration = Math.min(35, Math.max(20, Math.floor(targetMins / blockCount)));

    let currentStart = START_TIMES[c.focus] || START_TIMES.morning;
    const blocks: Block[] = [];

    for (let k = 0; k < blockCount; k++) {
      const startStr = hm(currentStart);
      const endStr = hm(currentStart + blockDuration);

      let activity = "";
      let category: Block["category"] = "practice";
      let priority: Block["priority"] = k === 0 ? "high" : "medium";
      let reason = "";

      if (isLightDay) {
        if (k === 0) {
          activity = `Light weekly recap for "${c.goal}"`;
          category = "review";
          priority = "medium";
          reason = "An easy recap day helps your mind rest and remember what you did all week.";
        } else {
          activity = `Pick 2 small goals for next week`;
          category = "checkpoint";
          priority = "low";
          reason = "Keep your next week simple and easy to start.";
        }
      } else {
        if (d <= 7) {
          if (k === 0) {
            activity = `Learn 1 small basic topic for "${c.goal}"`;
            category = "learn";
            priority = "high";
            reason = "Starting with one small topic keeps things simple and stress-free.";
          } else if (k === 1) {
            activity = `Try 2-3 quick hands-on examples for "${c.goal}"`;
            category = "practice";
            priority = "medium";
            reason = "Doing a tiny task right away makes it stick faster than just reading.";
          } else {
            activity = `Write 3 short notes on what you learned today`;
            category = "review";
            priority = "low";
            reason = "Simple notes in your own words make revision quick tomorrow.";
          }
        } else if (d <= 15) {
          if (k === 0) {
            activity = `Complete 1 small practice task for "${c.goal}"`;
            category = "practice";
            priority = "high";
            reason = "Step-by-step daily practice builds real confidence.";
          } else if (k === 1) {
            activity = `Check yesterday's mistakes and fix 1-2 of them`;
            category = "repair";
            priority = "medium";
            reason = "Fixing small mistakes early stops them from turning into habits.";
          } else {
            activity = `Do a quick 20-minute speed warm-up on "${c.goal}"`;
            category = "practice";
            priority = "low";
            reason = "Short repeat tasks make the basics feel automatic.";
          }
        } else if (d <= 22) {
          if (k === 0) {
            activity = `Work on 1 small real-life piece of "${c.goal}"`;
            category = "practice";
            priority = "high";
            reason = "Creating something real makes your progress visible.";
          } else if (k === 1) {
            activity = `Test your work and clean up small rough edges`;
            category = "repair";
            priority = "medium";
            reason = "Small polish steps turn practice work into something you can be proud of.";
          } else {
            activity = `Save today's best tip or checklist`;
            category = "review";
            priority = "low";
            reason = "Saving simple checklists saves time next week.";
          }
        } else if (d <= 27) {
          if (k === 0) {
            activity = `Practice the 1 part of "${c.goal}" that felt tricky`;
            category = "repair";
            priority = "high";
            reason = "Giving extra care to one tricky step boosts your overall skill fast.";
          } else if (k === 1) {
            activity = `Retry an older task you missed or found hard`;
            category = "practice";
            priority = "medium";
            reason = "Seeing how much easier an old task feels shows your real progress.";
          } else {
            activity = `Quick easy win session on "${c.goal}"`;
            category = "review";
            priority = "low";
            reason = "Finishing on an easy win keeps your motivation high.";
          }
        } else {
          if (k === 0) {
            activity = `Finish 1 complete mini-project or practice test for "${c.goal}"`;
            category = "checkpoint";
            priority = "high";
            reason = "Putting everything together proves how far you came from ${curLevelStr} to ${tgtLevelStr}.";
          } else if (k === 1) {
            activity = `Quick final check on any remaining questions`;
            category = "repair";
            priority = "medium";
            reason = "Clears up any last small doubts.";
          } else {
            activity = `Write a simple 15-minute daily habit plan for next month`;
            category = "review";
            priority = "low";
            reason = "Helps you keep your new habit going smoothly after Day 30.";
          }
        }
      }

      blocks.push({
        start: startStr,
        end: endStr,
        activity,
        category,
        priority,
        reason,
      });

      // 5-minute quick break between small tasks
      currentStart += blockDuration + 5;
    }

    return {
      day: d,
      day_label: dayLabel,
      calendar_date: calendarDate,
      phase,
      blocks,
    };
  });

  return Plan.parse({
    goal_summary: `Simple 30-day step-by-step plan for "${c.goal}" (${curLevelStr} → ${tgtLevelStr}), broken into easy daily tasks.`,
    definition_of_success: `Finish your small daily tasks for "${c.goal}" consistently over 30 days and see clear progress every week.`,
    strategy_overview: `Easy bite-sized daily steps for ${c.goal} during your ${c.focus} time.`,
    weekly_focus: [
      {
        week: 1,
        title: "Easy Basics & Daily Routine",
        focus: "Start with simple basics, small examples, and an easy daily habit.",
        expected_outcome: "You feel comfortable starting your tasks without overthinking.",
      },
      {
        week: 2,
        title: "Daily Practice & Small Fixes",
        focus: "Practice one small thing each day and gently fix common mistakes.",
        expected_outcome: "Noticeable speed and fewer small errors.",
      },
      {
        week: 3,
        title: "Small Real Projects",
        focus: "Use what you learned to create small real pieces of work.",
        expected_outcome: "You can complete small real tasks on your own.",
      },
      {
        week: 4,
        title: "Polish & Final Check",
        focus: "Clean up weak spots and finish one complete end-to-end sample.",
        expected_outcome: "Ready and confident at your target level.",
      },
    ],
    risk_notes: [
      `Keep it light and steady: 20-30 minute small tasks every day beat long exhausting marathons.`,
      c.distractions ? `Watch out for your main distraction: ${c.distractions}. Keep your phone away during each short block.` : `Silence notifications during your short 25-minute task blocks.`,
      c.fixed ? `Timed around your busy hours: ${c.fixed}.` : `Try doing your first small task at the same time each day so it becomes automatic.`,
    ],
    milestones: [
      { day: 7, milestone: "Week 1 Check: Finished basic setup and 7 days of small steps." },
      { day: 14, milestone: "Week 2 Check: Completed daily practice tasks and fixed early mistakes." },
      { day: 21, milestone: "Week 3 Check: Built your first small real example on your own." },
      { day: 30, milestone: "Day 30 Finish: Completed one full final project or practice check." },
    ],
    relevant_research_findings: [
      "Small 20-30 minute tasks are much easier to start and stick to every day.",
      "Quick check-ins help you catch missed days early and adjust without stress.",
      "One lighter day every week keeps your energy fresh for the next 6 days.",
    ],
    days,
    quality_score: 50,
    generated_at: new Date().toISOString(),
    plan_source: "demo",
  });
}
