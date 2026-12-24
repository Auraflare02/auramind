import type { Metadata } from "next";
import { createClient, isSupabaseAuthConfigured } from "@/lib/supabase/server";
import { loadDashboardData } from "@/lib/dashboard/loader";
import DashboardClient from "@/components/DashboardClient";
import HomePageClient from "@/components/HomePageClient";
import { constructMetadata } from "@/lib/seo/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "AuraMind AI – Your Personal AI Accountability & Productivity Assistant",
  description:
    "Discover AuraMind, an AI-powered productivity and accountability platform that helps you set goals, create personalised schedules, track progress and stay consistent.",
  path: "/",
  keywords: [
    "AuraMind",
    "AuraMind AI",
    "AuraMind App",
    "AI Accountability Assistant",
    "AI Productivity App",
    "AI Goal Planner",
    "AI Goal Tracking App",
    "Personal Productivity AI",
    "AI Calling Assistant",
    "Goal Management Platform",
    "30-day timetable",
    "hourly check-ins",
    "WhatsApp accountability",
  ],
});

export default async function HomePage() {
  if (isSupabaseAuthConfigured()) {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { profile, goals, stats } = await loadDashboardData(user);
        return <DashboardClient profile={profile} goals={goals} stats={stats} />;
      }
    } catch {
      // Fall back to public homepage if auth check fails
    }
  }

  return <HomePageClient />;
}
