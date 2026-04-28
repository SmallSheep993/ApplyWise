import { ReminderStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { buildDashboardSummary } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [applications, reminders] = await Promise.all([
    prisma.application.findMany(),
    prisma.followUpReminder.findMany({
      where: { status: ReminderStatus.PENDING },
      include: { application: { select: { companyName: true, roleTitle: true } } },
      orderBy: { remindAt: "asc" },
      take: 5
    })
  ]);

  const summary = buildDashboardSummary(applications, reminders);
  return NextResponse.json(summary);
}
