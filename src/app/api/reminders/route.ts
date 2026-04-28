import { ReminderStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createReminderSchema = z.object({
  applicationId: z.string().min(1),
  remindAt: z.string().datetime(),
  message: z.string().min(1)
});

export async function GET() {
  const reminders = await prisma.followUpReminder.findMany({
    where: { status: ReminderStatus.PENDING },
    include: { application: true },
    orderBy: { remindAt: "asc" },
    take: 10
  });
  return NextResponse.json(reminders);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createReminderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const reminder = await prisma.followUpReminder.create({
    data: {
      applicationId: parsed.data.applicationId,
      remindAt: new Date(parsed.data.remindAt),
      message: parsed.data.message
    }
  });
  return NextResponse.json(reminder, { status: 201 });
}
