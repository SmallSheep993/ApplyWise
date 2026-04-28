# ApplyWise - Job Application Tracker & Analytics

A TypeScript-based job application tracking and analytics platform that collects application lifecycle events and visualizes performance in a dashboard.

## Features

- Track applications by company, role type, source, and status
- Collect event history for each application
- Compute dashboard analytics:
  - Total applications
  - Rejected count
  - Interview count
  - Waiting count
  - Response rate
  - Interview conversion rate
  - Offer rate
  - Weekly application trend
  - Breakdown by role type
  - Breakdown by source
  - Upcoming follow-up reminders
- Create and update follow-up reminders

## Stack

- Next.js (App Router) + TypeScript
- Prisma ORM + SQLite
- Recharts for dashboard visualization
- Zod for API input validation

## Quick Start

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## API Endpoints

- `GET /api/applications`
- `POST /api/applications`
- `POST /api/applications/:id/events`
- `GET /api/reminders`
- `POST /api/reminders`
- `PATCH /api/reminders/:id`
- `GET /api/dashboard`

## Example Requests

### Create Application

```bash
curl -X POST http://localhost:3000/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "OpenAI",
    "roleTitle": "Software Engineer",
    "roleType": "SWE",
    "source": "LINKEDIN"
  }'
```

### Add Event

```bash
curl -X POST http://localhost:3000/api/applications/<APPLICATION_ID>/events \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "INTERVIEW_SCHEDULED",
    "eventAt": "2026-04-28T20:00:00.000Z"
  }'
```

### Create Reminder

```bash
curl -X POST http://localhost:3000/api/reminders \
  -H "Content-Type: application/json" \
  -d '{
    "applicationId": "<APPLICATION_ID>",
    "remindAt": "2026-05-01T15:00:00.000Z",
    "message": "Send a polite follow-up email."
  }'
```
