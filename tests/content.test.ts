import test from "node:test";
import assert from "node:assert/strict";

import {
  aboutPages,
  dimensions,
  profile,
  projects,
  skills,
  timeline,
} from "../src/lib/content.ts";

const HEX = /^#[0-9a-fA-F]{6}$/;
const SHAPES = ["ico", "torus", "tetra", "octa", "knot"];

test("the room lists the four case studies in the order the HUD shows them", () => {
  assert.deepEqual(
    projects.map((project) => project.id),
    ["halo", "tidal", "mono", "atlas"],
  );
  assert.deepEqual(
    projects.map((project) => project.name),
    ["HALO", "TIDAL", "MONO", "ATLAS"],
  );
  assert.deepEqual(
    projects.map((project) => project.year),
    ["2025", "2024", "2024", "2023"],
  );
});

test("every project carries what the case study screen renders", () => {
  for (const project of projects) {
    const where = `project ${project.id}`;
    const text = [
      "name",
      "subtitle",
      "year",
      "role",
      "client",
      "summary",
      "challenge",
      "approach",
      "outcome",
      "study",
    ] as const;

    for (const field of text) {
      assert.equal(typeof project[field], "string", `${where}: ${field} must be a string`);
      assert.ok(project[field].trim().length > 0, `${where}: ${field} is empty`);
    }

    assert.match(project.accent, HEX, `${where}: accent is not a hex colour`);
    assert.match(project.accentAlt, HEX, `${where}: accentAlt is not a hex colour`);

    assert.ok(project.metrics.length > 0, `${where}: no metrics to show`);
    for (const metric of project.metrics) {
      assert.ok(metric.label.trim().length > 0, `${where}: metric without a label`);
      assert.ok(metric.value.trim().length > 0, `${where}: metric "${metric.label}" has no value`);
    }

    assert.ok(project.stack.length > 0, `${where}: empty stack`);
    for (const entry of project.stack) {
      assert.ok(entry.trim().length > 0, `${where}: blank stack entry`);
    }
  }
});

test("the book has six written pages, numbered in order", () => {
  assert.deepEqual(
    aboutPages.map((page) => page.kicker),
    ["01", "02", "03", "04", "05", "06"],
  );
  assert.deepEqual(
    aboutPages.map((page) => page.heading),
    ["ORIGIN", "PRACTICE", "TIMELINE", "OFF-SCREEN", "PRESS", "ELSEWHERE"],
  );

  for (const page of aboutPages) {
    assert.ok(page.heading.trim().length > 0, "page without a heading");
    assert.ok(page.lines.length >= 2, `page ${page.heading} needs at least two lines`);
    for (const line of page.lines) {
      assert.ok(line.trim().length > 0, `page ${page.heading} has a blank line`);
    }
    assert.ok(page.footer.trim().length > 0, `page ${page.heading} has no footer`);
  }
});

test("every toolkit skill has a usable level, shape and colour", () => {
  assert.equal(new Set(skills.map((skill) => skill.id)).size, skills.length, "skill ids repeat");

  for (const skill of skills) {
    assert.ok(skill.level >= 0 && skill.level <= 100, `${skill.id}: level ${skill.level} out of range`);
    assert.ok(SHAPES.includes(skill.shape), `${skill.id}: unknown shape ${skill.shape}`);
    assert.match(skill.color, HEX, `${skill.id}: colour is not a hex value`);
    assert.ok(skill.note.trim().length > 0, `${skill.id}: no note`);
  }
});

test("the dimension lever offers exactly a day and a night room", () => {
  assert.deepEqual(Object.keys(dimensions).sort(), ["cyberpunk", "day"]);
  assert.equal(dimensions.day.label, "DAY");
  assert.equal(dimensions.cyberpunk.label, "NIGHT");
  for (const room of Object.values(dimensions)) {
    assert.ok(room.title.trim().length > 0, `${room.label}: room has no title`);
    assert.ok(room.note.trim().length > 0, `${room.label}: room has no note`);
  }
});

test("the timeline runs newest first", () => {
  const years = timeline.map((entry) => Number(entry.year));
  assert.deepEqual(years, [...years].sort((a, b) => b - a));
  for (const entry of timeline) {
    assert.ok(entry.role.trim().length > 0, `${entry.year}: no role`);
    assert.ok(entry.org.trim().length > 0, `${entry.year}: no organisation`);
  }
});

test("the contact details a visitor copies are complete", () => {
  assert.equal(profile.name, "NARIN V.");
  assert.match(profile.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/, "profile email is not an address");
  assert.ok(profile.tagline.trim().length > 0, "no tagline");
  assert.ok(profile.socials.length > 0, "no social links");
  for (const social of profile.socials) {
    assert.ok(social.label.trim().length > 0, "social link without a label");
    assert.match(social.href, /^https:\/\//, `${social.label}: link is not https`);
  }
});

test("case study slugs are unique", () => {
  assert.equal(new Set(projects.map((project) => project.id)).size, projects.length);
});
