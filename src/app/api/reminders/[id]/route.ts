import { ReminderStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateReminderSchema = z.object({
  status: z.nativeEnum(ReminderStatus)
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const parsed = updateReminderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const reminder = await prisma.followUpReminder.update({
    where: { id },
    data: { status: parsed.data.status }
  });
  return NextResponse.json(reminder);
}
