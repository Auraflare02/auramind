import { redirect } from "next/navigation";
import { createClient, isSupabaseAuthConfigured } from "@/lib/supabase/server";
import { loadDashboardData } from "@/lib/dashboard/loader";
import DashboardClient from "@/components/DashboardClient";

export const metadata = {
  title: "Dashboard — AuraMind",
  description: "Your personalized 30-day goal timetables, daily check-ins, and focus progress.",
};

export default async function DashboardPage() {
  if (!isSupabaseAuthConfigured()) {
    redirect("/login?next=/dashboard");
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const { profile, goals, stats } = await loadDashboardData(user);

  return <DashboardClient profile={profile} goals={goals} stats={stats} />;
}
