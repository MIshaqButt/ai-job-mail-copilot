import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEmlFile,
  draftApplicationEmail,
  estimateDaysAgo,
  extractEmails,
  hasAlreadyApplied,
  isWithinDays,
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
