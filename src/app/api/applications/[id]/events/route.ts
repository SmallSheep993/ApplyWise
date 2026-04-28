import { ApplicationStatus, EventType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createEventSchema = z.object({
  eventType: z.nativeEnum(EventType),
  eventAt: z.string().datetime(),
  metadata: z.record(z.string(), z.unknown()).optional()
});

function statusFromEvent(eventType: EventType): ApplicationStatus | null {
  if (eventType === EventType.REJECTED) return ApplicationStatus.REJECTED;
  if (eventType === EventType.INTERVIEW_SCHEDULED || eventType === EventType.INTERVIEW_COMPLETED) {
    return ApplicationStatus.INTERVIEW;
  }
  if (eventType === EventType.OFFER_RECEIVED || eventType === EventType.OFFER_ACCEPTED) {
    return ApplicationStatus.OFFER;
  }
  return null;
}

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const eventDate = new Date(parsed.data.eventAt);
  const mappedStatus = statusFromEvent(parsed.data.eventType);

  const result = await prisma.application.update({
    where: { id },
    data: {
      lastEventAt: eventDate,
      currentStatus: mappedStatus ?? undefined,
      events: {
        create: {
          eventType: parsed.data.eventType,
          eventAt: eventDate,
          metadata: parsed.data.metadata ? JSON.stringify(parsed.data.metadata) : undefined
        }
      }
    },
    include: { events: true }
  });

  return NextResponse.json(result, { status: 201 });
}
