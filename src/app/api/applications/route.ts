import { ApplicationStatus, EventType, JobSource, RoleType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createApplicationSchema = z.object({
  companyName: z.string().min(1),
  roleTitle: z.string().min(1),
  roleType: z.nativeEnum(RoleType),
  source: z.nativeEnum(JobSource),
  currentStatus: z.nativeEnum(ApplicationStatus).optional(),
  notes: z.string().optional()
});

export async function GET() {
  const data = await prisma.application.findMany({
    orderBy: { appliedAt: "desc" }
  });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const now = new Date();
  const app = await prisma.application.create({
    data: {
      ...parsed.data,
      currentStatus: parsed.data.currentStatus ?? ApplicationStatus.APPLIED,
      appliedAt: now,
      lastEventAt: now,
      events: {
        create: {
          eventType: EventType.APPLICATION_SUBMITTED,
          eventAt: now
        }
      }
    }
  });

  return NextResponse.json(app, { status: 201 });
}
