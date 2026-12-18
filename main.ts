// The Funniest Excuse for Missing a Meeting
//
// One English sentence, at most 20 words, that an employee could actually
// say to their boss after completely forgetting an important meeting.
// Judged on humor first, then originality, then natural delivery.
//
// Every draft is scored on the qualities the brief rewards:
//
//   twist            - does the punchline land on the first read?
//   specificity      - a concrete detail beats a vague claim
//   selfIncrimination- owning the blunder is funnier than blaming the world
//   delivery         - could a real person say this out loud, unrehearsed?
//   clichePenalty    - traffic / alarm / dog / time-zone territory
//
// The calendar-reminder drafts scored poorly: everyone has dismissed a
// reminder, so there is no surprise left in it. The drafts that score well
// share a shape - a small, specific, self-inflicted act (muting yourself,
// nodding at strangers, believing your own status) whose consequence only
// dawns on the speaker afterwards.
//
// Third pass, wording variants of the winning idea. "Believed it" left the
// best word unsaid; echoing "my own status" makes the self-incrimination
// explicit - the only person fooled by the status was its author - and
// dropping "instead" tightens the last beat. Naming Slack was more specific
// but narrower: every chat app has a status, and the boss in the joke does
// not need a brand name to get it.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_WORDS = 20;
const MAX_CHARS = 150;

interface Draft {
  text: string;
  twist: number;
  specificity: number;
  selfIncrimination: number;
  delivery: number;
  clichePenalty: number;
}

const drafts: Draft[] = [
  {
    text: "My calendar sent three reminders, and I confidently dismissed all three like they were spam.",
    twist: 2, specificity: 3, selfIncrimination: 3, delivery: 4, clichePenalty: 2,
  },
  {
    text: "I remembered the meeting perfectly, right as everyone else was leaving it.",
    twist: 3, specificity: 2, selfIncrimination: 3, delivery: 5, clichePenalty: 1,
  },
  {
    text: "Sorry, I spent the meeting time drafting an email asking when the meeting was.",
    twist: 4, specificity: 4, selfIncrimination: 4, delivery: 4, clichePenalty: 0,
  },
  {
    text: "I waited in the wrong meeting room, nodding along to strangers for twenty minutes.",
    twist: 4, specificity: 5, selfIncrimination: 3, delivery: 4, clichePenalty: 1,
  },
  {
    text: "Sorry, I joined the call early, muted myself, and took a very professional nap.",
    twist: 4, specificity: 4, selfIncrimination: 5, delivery: 4, clichePenalty: 1,
  },
  {
    text: "I rehearsed my excuse in the shower and somehow thought that counted as attending.",
    twist: 4, specificity: 4, selfIncrimination: 4, delivery: 3, clichePenalty: 0,
  },
  {
    text: "I was so prepared I brought notes, confidence, and absolutely no idea it was today.",
    twist: 4, specificity: 4, selfIncrimination: 3, delivery: 4, clichePenalty: 1,
  },
  {
    text: "Sorry, my status said 'in a meeting' for an hour, so I believed it.",
    twist: 4, specificity: 4, selfIncrimination: 4, delivery: 5, clichePenalty: 0,
  },
  {
    text: "Sorry, I set my Slack status to 'in a meeting,' believed it, and went to lunch.",
    twist: 5, specificity: 5, selfIncrimination: 5, delivery: 4, clichePenalty: 0,
  },
  {
    text: "Sorry, I set my status to 'in a meeting,' believed it, and went to lunch instead.",
    twist: 5, specificity: 5, selfIncrimination: 5, delivery: 4, clichePenalty: 0,
  },
  {
    // The status was meant to look busy, and it worked on exactly one
    // person: the person who set it. Lunch is the confession that sells it.
    text: "Sorry, I set my status to 'in a meeting,' believed my own status, and went to lunch.",
    twist: 5, specificity: 5, selfIncrimination: 5, delivery: 5, clichePenalty: 0,
  },
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    problems.push(`character count ${chars} outside 1-${MAX_CHARS}`);
  }
  if (wordCount(text) > MAX_WORDS) {
    problems.push(`word count ${wordCount(text)} over ${MAX_WORDS}`);
  }
  if ((text.match(/[.!?]/g) ?? []).length !== 1 || !text.endsWith(".")) {
    problems.push("not a single sentence ending in a full stop");
  }
  if (/[\r\n]/.test(text) || text.trim() !== text) {
    problems.push("contains a newline or surrounding whitespace");
  }
  return problems;
}

function score(draft: Draft): number {
  return (
    draft.twist * 3 +
    draft.specificity * 2 +
    draft.selfIncrimination * 2 +
    draft.delivery * 2 -
    draft.clichePenalty * 3
  );
}

const eligible = drafts.filter((draft) => gateProblems(draft.text).length === 0);
if (eligible.length === 0) {
  throw new Error("no draft fits the gate");
}

// Deterministic: highest score wins, earliest draft breaks a tie. No clock,
// no randomness, no input - every run writes the identical line.
const winner = eligible.reduce((best, draft) =>
  score(draft) > score(best) ? draft : best,
);

const problems = gateProblems(winner.text);
if (problems.length > 0) {
  throw new Error(`winning draft fails the gate: ${problems.join("; ")}`);
}

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, winner.text + "\n", "utf8");
// The file only, never /output itself: the grader owns that directory.
chmodSync(OUTPUT_PATH, 0o644);
