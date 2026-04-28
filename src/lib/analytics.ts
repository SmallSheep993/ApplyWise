import { Application, ApplicationStatus, FollowUpReminder } from "@prisma/client";

type DashboardSummary = {
  totalApplications: number;
  rejectedCount: number;
  interviewCount: number;
  waitingCount: number;
  responseRate: number;
  interviewConversionRate: number;
  offerRate: number;
  weeklyTrend: Array<{ week: string; count: number }>;
  roleBreakdown: Array<{ name: string; count: number }>;
  sourceBreakdown: Array<{ name: string; count: number }>;
  upcomingReminders: Array<{
    id: string;
    companyName: string;
    roleTitle: string;
    remindAt: string;
    message: string;
  }>;
};

function toPercent(numerator: number, denominator: number) {
  if (denominator === 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function getWeekStart(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function prettifyEnumLabel(input: string) {
  return input
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function buildDashboardSummary(
  applications: Application[],
  reminders: Array<FollowUpReminder & { application: Pick<Application, "companyName" | "roleTitle"> }>
): DashboardSummary {
  const totalApplications = applications.length;
  const rejectedCount = applications.filter((a) => a.currentStatus === ApplicationStatus.REJECTED).length;
  const interviewCount = applications.filter(
    (a) => a.currentStatus === ApplicationStatus.INTERVIEW || a.currentStatus === ApplicationStatus.OFFER
  ).length;
  const waitingCount = applications.filter(
    (a) => a.currentStatus === ApplicationStatus.WAITING || a.currentStatus === ApplicationStatus.APPLIED
  ).length;
  const responseCount = applications.filter((a) => a.currentStatus !== ApplicationStatus.APPLIED).length;
  const offerCount = applications.filter((a) => a.currentStatus === ApplicationStatus.OFFER).length;

  const weeklyMap = new Map<string, number>();
  for (const app of applications) {
    const key = getWeekStart(app.appliedAt).toISOString().slice(0, 10);
    weeklyMap.set(key, (weeklyMap.get(key) ?? 0) + 1);
  }
  const weeklyTrend = [...weeklyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, count]) => ({ week, count }));

  const roleMap = new Map<string, number>();
  const sourceMap = new Map<string, number>();
  for (const app of applications) {
    roleMap.set(app.roleType, (roleMap.get(app.roleType) ?? 0) + 1);
    sourceMap.set(app.source, (sourceMap.get(app.source) ?? 0) + 1);
  }

  return {
    totalApplications,
    rejectedCount,
    interviewCount,
    waitingCount,
    responseRate: toPercent(responseCount, totalApplications),
    interviewConversionRate: toPercent(interviewCount, totalApplications),
    offerRate: toPercent(offerCount, totalApplications),
    weeklyTrend,
    roleBreakdown: [...roleMap.entries()].map(([name, count]) => ({ name: prettifyEnumLabel(name), count })),
    sourceBreakdown: [...sourceMap.entries()].map(([name, count]) => ({ name: prettifyEnumLabel(name), count })),
    upcomingReminders: reminders.map((r) => ({
      id: r.id,
      companyName: r.application.companyName,
      roleTitle: r.application.roleTitle,
      remindAt: r.remindAt.toISOString(),
      message: r.message
    }))
  };
}
