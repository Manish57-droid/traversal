// Practice MCQs shown after each guide topic's theory (10 per topic).
//
// One JSON file per guide, named like the guide's .md file, keyed by the
// topic slug (slugify(title) in ../index.ts):
//
//   { "<topic-slug>": [ { "question", "options": [4], "answer": 0-3, "explanation" } ] }
//
// question / options / explanation are Markdown (inline code and ```
// blocks are fine). Generated from each topic's theory by
// scripts/generate-practice.mjs, then reviewed; edit the JSON freely.

import c from "./c.json";
import cpp from "./cpp.json";
import oopCpp from "./oop-cpp.json";
import python from "./python.json";
import javascript from "./javascript.json";
import java from "./java.json";
import networking from "./networking.json";
import os from "./os.json";
import generativeAi from "./generative-ai.json";
import dbms from "./dbms.json";
import sql from "./sql.json";
import dataStructures from "./data-structures.json";
import type { PracticeQuestion } from "../shared";

type PracticeFile = Record<string, PracticeQuestion[]>;

// Keyed by guide slug (GUIDE_INFO in ../shared.ts).
const PRACTICE: Record<string, PracticeFile> = {
  c,
  cpp,
  oop: oopCpp,
  python,
  javascript,
  java,
  networking,
  os,
  "generative-ai": generativeAi,
  dbms,
  sql,
  "data-structures": dataStructures,
} as Record<string, PracticeFile>;

export function getTopicPractice(guideSlug: string, topicSlug: string): PracticeQuestion[] {
  const list = PRACTICE[guideSlug]?.[topicSlug];
  if (!Array.isArray(list)) return [];
  return list.filter(
    (q) =>
      typeof q?.question === "string" &&
      Array.isArray(q.options) &&
      q.options.length >= 2 &&
      Number.isInteger(q.answer) &&
      q.answer >= 0 &&
      q.answer < q.options.length
  );
}
