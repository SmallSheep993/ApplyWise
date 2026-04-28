import { ReminderStatus } from "@prisma/client";
import Dashboard from "@/components/dashboard";
import { buildDashboardSummary } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const [applications, reminders] = await Promise.all([
    prisma.application.findMany(),
    prisma.followUpReminder.findMany({
      where: { status: ReminderStatus.PENDING },
      include: { application: { select: { companyName: true, roleTitle: true } } },
      orderBy: { remindAt: "asc" },
      take: 5
    })
  ]);
  const data = buildDashboardSummary(applications, reminders);
  return <Dashboard data={data} />;
}
