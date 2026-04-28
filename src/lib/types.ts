import { ApplicationStatus, EventType, JobSource, ReminderStatus, RoleType } from "@prisma/client";

export type CreateApplicationInput = {
  companyName: string;
  roleTitle: string;
  roleType: RoleType;
  source: JobSource;
  currentStatus?: ApplicationStatus;
  notes?: string;
};

export type CreateEventInput = {
  eventType: EventType;
  eventAt: string;
  metadata?: Record<string, unknown>;
};

export type CreateReminderInput = {
  applicationId: string;
  remindAt: string;
  message: string;
};

export type UpdateReminderInput = {
  status: ReminderStatus;
};
