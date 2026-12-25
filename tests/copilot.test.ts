import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEmlFile,
  buildGmailComposeUrl,
  buildOutlookComposeUrl,
  draftApplicationEmail,
  estimateDaysAgo,
  extractEmails,
  hasAlreadyApplied,
  hasAlreadyAppliedToCompany,
  isWithinDays,
  normalizeCompanyName,
  parseHiringPost,
  scoreJobMatch,
} from "../src/lib/copilot.ts";

test("extractEmails and parseHiringPost detect hiring email and 7-day freshness", () => {
  const raw = `We are hiring a Senior Flutter Engineer at FinCore Labs!
Posted 3 days ago · Remote
Must know Flutter, Dart, BLoC, Clean Architecture, and Firebase.
Send your CV to hiring@fincore.io`;

  assert.deepEqual(extractEmails(raw), ["hiring@fincore.io"]);
  assert.equal(estimateDaysAgo(raw), 3);
  assert.equal(isWithinDays(3, 7), true);
  assert.equal(isWithinDays(14, 7), false);

  const job = parseHiringPost(raw);
  assert.equal(job.email, "hiring@fincore.io");
  assert.equal(job.daysAgo, 3);
  assert.equal(job.location, "Remote");
});

test("scoreJobMatch selects relevant skills and top 3 portfolio projects", () => {
  const match = scoreJobMatch({
    title: "Senior NestJS & Webhook Engineer",
    description: "Looking for NestJS, TypeScript, webhooks, Docker, PostgreSQL, fintech experience.",
  });
  assert.ok(match.score >= 70);
  assert.ok(match.matchedSkills.includes("nestjs"));
  assert.equal(match.topProjects.length, 3);
  assert.equal(match.topProjects[0].title, "nestjs-webhook-engine");
});

test("draftApplicationEmail builds mailto + .eml and guards duplicates", () => {
  const job = parseHiringPost("Senior Flutter Dev\nPosted 2 days ago\nEmail jobs@acme.dev");
  const match = scoreJobMatch(job);
  const draft = draftApplicationEmail(job, match);

  assert.ok(draft.mailtoUrl.startsWith("mailto:jobs%40acme.dev"));
  const eml = buildEmlFile(draft);
  assert.ok(eml.includes("To: jobs@acme.dev"));
  assert.ok(eml.includes("Subject: Application:"));

  assert.equal(hasAlreadyApplied([draft], "jobs@acme.dev"), false);
  draft.status = "sent";
  assert.equal(hasAlreadyApplied([draft], "jobs@acme.dev"), true);
});

test("hasAlreadyAppliedToCompany blocks duplicate company even with different email", () => {
  assert.equal(normalizeCompanyName("NovaPay Labs Inc."), "novapay");
  const job = parseHiringPost("Senior Flutter Dev at NovaPay Labs\nEmail hr@novapay.io");
  const draft = draftApplicationEmail(job, scoreJobMatch(job));

  // Same company normalized name ("NovaPay" vs "NovaPay Labs Inc.") with a DIFFERENT email
  assert.equal(hasAlreadyAppliedToCompany([draft], "NovaPay Ltd.", "careers@novapay.io"), true);
  // Different company & email is allowed
  assert.equal(hasAlreadyAppliedToCompany([draft], "OtherCo", "careers@otherco.io"), false);
  // Skipped drafts don't block future re-evaluation
  draft.status = "skipped";
  assert.equal(hasAlreadyAppliedToCompany([draft], "NovaPay Ltd.", "careers@novapay.io"), false);
});

test("scoreJobMatch uses whole-word boundaries (no false ai/rag hits in unrelated words)", () => {
  const unrelated = scoreJobMatch({
    title: "Senior Paid Social Manager – Meta Ads",
    description: "Manage campaigns and übertragen budgets for D2C brands.",
  });
  assert.deepEqual(unrelated.matchedSkills, []);
});

test("supports any custom user profile and generates Gmail/Outlook compose URLs", () => {
  const customProfile = {
    name: "Alex Rivera",
    headline: "Senior Backend Engineer",
    email: "alex@example.dev",
    phone: "+1 555 0100",
    location: "Remote",
    portfolio: "https://alex.dev",
    github: "https://github.com/alex",
    linkedin: "https://linkedin.com/in/alex",
    skills: ["python", "django", "postgresql"],
    projects: [],
  };
  const job = parseHiringPost("Python Django Engineer at CloudCo\nEmail hr@cloudco.io");
  const match = scoreJobMatch(job, customProfile);
  const draft = draftApplicationEmail(job, match, customProfile);

  assert.ok(draft.subject.includes("Alex Rivera"));
  assert.ok(draft.body.includes("alex@example.dev"));
  assert.ok(buildGmailComposeUrl(draft).startsWith("https://mail.google.com/mail/?"));
  assert.ok(buildOutlookComposeUrl(draft).startsWith("https://outlook.live.com/mail/0/deeplink/compose?"));
});
