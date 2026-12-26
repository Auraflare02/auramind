import type { Metadata } from "next";
import HomePageClient from "@/components/HomePageClient";
import { constructMetadata } from "@/lib/seo/config";

export const metadata: Metadata = constructMetadata({
  title: "Create New Goal — 30-Day AI Timetable | AuraMind",
  description:
    "Set your goal, daily free time, and focus window to generate a personalized 30-day timetable with small daily tasks.",
  path: "/create-goal",
  noIndex: true,
});

export default function CreateGoalPage() {
  return <HomePageClient showPoster={false} />;
}
