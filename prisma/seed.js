const { PrismaClient, RoleType, JobSource, ApplicationStatus, EventType } = require("@prisma/client");

const prisma = new PrismaClient();

function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

async function main() {
  await prisma.followUpReminder.deleteMany();
  await prisma.applicationEvent.deleteMany();
  await prisma.application.deleteMany();

  const seedData = [
    ["Stripe", "Software Engineer", RoleType.SWE, JobSource.LINKEDIN, ApplicationStatus.INTERVIEW, 3],
    ["Notion", "Data Analyst", RoleType.DATA_ANALYST, JobSource.INDEED, ApplicationStatus.REJECTED, 10],
    ["Vercel", "Frontend Engineer", RoleType.SWE, JobSource.REFERRAL, ApplicationStatus.OFFER, 15],
    ["Datadog", "QA Engineer", RoleType.QA, JobSource.HANDSHAKE, ApplicationStatus.WAITING, 6],
    ["Figma", "Product Analyst", RoleType.DATA_ANALYST, JobSource.LINKEDIN, ApplicationStatus.INTERVIEW, 12],
    ["Linear", "Software Engineer", RoleType.SWE, JobSource.COMPANY_SITE, ApplicationStatus.WAITING, 1],
    ["Snowflake", "QA Engineer", RoleType.QA, JobSource.INDEED, ApplicationStatus.REJECTED, 8],
    ["Brex", "Backend Engineer", RoleType.SWE, JobSource.LINKEDIN, ApplicationStatus.APPLIED, 0]
  ];

  for (const [companyName, roleTitle, roleType, source, currentStatus, ago] of seedData) {
    const appliedAt = daysAgo(ago);
    const app = await prisma.application.create({
      data: { companyName, roleTitle, roleType, source, currentStatus, appliedAt, lastEventAt: appliedAt }
    });

    await prisma.applicationEvent.create({
      data: {
        applicationId: app.id,
        eventType: EventType.APPLICATION_SUBMITTED,
        eventAt: appliedAt
      }
    });

    if (currentStatus === ApplicationStatus.REJECTED) {
      await prisma.applicationEvent.create({
        data: {
          applicationId: app.id,
          eventType: EventType.REJECTED,
          eventAt: daysAgo(Math.max(ago - 2, 0))
        }
      });
    }

    if (currentStatus === ApplicationStatus.INTERVIEW || currentStatus === ApplicationStatus.OFFER) {
      await prisma.applicationEvent.create({
        data: {
          applicationId: app.id,
          eventType: EventType.INTERVIEW_SCHEDULED,
          eventAt: daysAgo(Math.max(ago - 4, 0))
        }
      });
    }

    if (currentStatus === ApplicationStatus.OFFER) {
      await prisma.applicationEvent.create({
        data: {
          applicationId: app.id,
          eventType: EventType.OFFER_RECEIVED,
          eventAt: daysAgo(Math.max(ago - 7, 0))
        }
      });
    }
  }

  const waitingApp = await prisma.application.findFirst({ where: { currentStatus: ApplicationStatus.WAITING } });
  if (waitingApp) {
    const remindAt = new Date();
    remindAt.setDate(remindAt.getDate() + 2);
    await prisma.followUpReminder.create({
      data: {
        applicationId: waitingApp.id,
        remindAt,
        message: "Send follow-up email for application status."
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
