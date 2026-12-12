// Generates the 10 practice MCQs per Interview Prep topic, grounded in that
// topic's own theory, into lib/interview-guides/practice/<guide>.json.
//
//   node scripts/generate-practice.mjs            # every guide
//   node scripts/generate-practice.mjs cpp os     # only these .md files
//   node scripts/generate-practice.mjs --force    # regenerate existing topics
//
// Resumable: topics that already have 10 valid questions are skipped and the
// JSON is saved after every topic, so it can be stopped and re-run at any time
// (useful on Gemini's free tier, which rate-limits). Needs GEMINI_API_KEY in
// .env.local.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GUIDES_DIR = path.join(ROOT, "lib", "interview-guides");
const OUT_DIR = path.join(GUIDES_DIR, "practice");
const MODEL = process.env.PRACTICE_MODEL || "gemini-flash-latest";
const PER_TOPIC = 10;
const MAX_BODY_CHARS = 30000;

const GUIDE_FILES = ["c", "cpp", "oop-cpp", "python", "javascript", "java", "networking", "os", "generative-ai", "dbms", "sql", "data-structures"];

function loadEnv() {
  const file = path.join(ROOT, ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

// Must match slugify() and parseTopics() in lib/interview-guides/index.ts.
// Gemini sometimes writes LaTeX-style backslashes ("\log n") without
// escaping them, which is invalid JSON. Double any backslash that does not
// start a valid JSON escape, then parse.
function parseLooseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return JSON.parse(text.replace(/\\(?!["\\/bfnrtu])/g, "\\\\"));
  }
}

function slugify(title) {
  return title.toLowerCase().replace(/\+\+/g, "pp").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function parseTopics(source) {
  return source
    .replace(/\r/g, "")
    .split(/^=== /m)
    .slice(1)
    .map((chunk) => {
      const sep = chunk.indexOf("\n---\n");
      const title = chunk.slice(0, sep).split("\n")[0].trim();
      return { title, slug: slugify(title), body: chunk.slice(sep + 5).trim() };
    });
}

function isValid(list) {
  return (
    Array.isArray(list) &&
    list.length === PER_TOPIC &&
    list.every(
      (q) =>
        typeof q?.question === "string" &&
        q.question.trim() &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.options.every((o) => typeof o === "string" && o.trim()) &&
        new Set(q.options.map((o) => o.trim())).size === 4 &&
        Number.isInteger(q.answer) &&
        q.answer >= 0 &&
        q.answer <= 3 &&
        typeof q.explanation === "string" &&
        q.explanation.trim()
    )
  );
}

function prompt(guideName, topic) {
  return `You are writing interview-preparation practice questions for computer-science students.

Subject: ${guideName}
Topic: ${topic.title}

Theory the student has just read (Markdown):
<theory>
${topic.body.slice(0, MAX_BODY_CHARS)}
</theory>

Write exactly ${PER_TOPIC} multiple-choice questions that test this topic, the kind asked in campus placement technical rounds and interviews.

Rules:
- Base every question on the theory above; do not test anything it does not cover.
- Mix: definitions/concepts, "what is the output of this code" (where the topic has code), spotting bugs or errors, comparisons, and applied scenarios. Order roughly from easier to harder.
- Exactly 4 options per question, exactly one correct, plausible distractors, all 4 options distinct. Don't use "All of the above" or "None of the above".
- Spread the correct answer's position across A–D (don't put it in the same slot every time).
- For output questions, trace the code carefully: the stated answer must be exactly what the program prints.
- Markdown is allowed: use \`inline code\` for identifiers and short snippets and fenced code blocks with a language tag for multi-line code. Options must be short (one line).
- explanation: 1–3 sentences saying why the answer is right (and, where useful, why a tempting distractor is wrong).

Respond with JSON only: an array of ${PER_TOPIC} objects
[{"question": string, "options": [string, string, string, string], "answer": 0-3 (index of the correct option), "explanation": string}]`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function retryDelayMs(err) {
  const text = String(err?.message ?? "");
  const m = text.match(/retry in ([\d.]+)s/i) || text.match(/"retryDelay":"(\d+)s"/);
  return m ? Math.ceil(parseFloat(m[1]) * 1000) + 1000 : 60000;
}

async function generateTopic(ai, guideName, topic) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await ai.models.generateContent({
        model: MODEL,
        contents: [{ role: "user", parts: [{ text: prompt(guideName, topic) }] }],
        config: { responseMimeType: "application/json", temperature: 0.7, maxOutputTokens: 16384 },
      });
      const list = parseLooseJson((res.text ?? "").replace(/^```(?:json)?\s*|\s*```$/g, ""));
      const cleaned = Array.isArray(list)
        ? list.slice(0, PER_TOPIC).map((q) => ({
            question: String(q.question ?? "").trim(),
            options: (q.options ?? []).map((o) => String(o).trim()),
            answer: Number(q.answer),
            explanation: String(q.explanation ?? "").trim(),
          }))
        : null;
      if (isValid(cleaned)) return cleaned;
      console.warn(`    invalid response (attempt ${attempt}), retrying`);
    } catch (err) {
      const status = err?.status;
      if (/PerDay/i.test(String(err?.message))) {
        throw new Error("Gemini's daily request quota is used up. Re-run tomorrow; finished topics are kept.");
      }
      if (status === 429 || status === 503 || status === "RESOURCE_EXHAUSTED" || status === "UNAVAILABLE") {
        const wait = retryDelayMs(err);
        console.warn(`    rate limited / busy, waiting ${Math.round(wait / 1000)}s`);
        await sleep(wait);
        continue;
      }
      console.warn(`    error (attempt ${attempt}): ${err?.message ?? err}`);
      await sleep(3000);
    }
  }
  return null;
}

async function main() {
  loadEnv();
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set (.env.local).");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const only = args.filter((a) => !a.startsWith("--"));
  const files = only.length ? GUIDE_FILES.filter((f) => only.includes(f)) : GUIDE_FILES;

  const shared = fs.readFileSync(path.join(GUIDES_DIR, "shared.ts"), "utf8");
  let failed = 0;

  for (const file of files) {
    const topics = parseTopics(fs.readFileSync(path.join(GUIDES_DIR, `${file}.md`), "utf8"));
    const outFile = path.join(OUT_DIR, `${file}.json`);
    const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, "utf8")) : {};
    const slug = file === "oop-cpp" ? "oop" : file;
    const guideName = shared.match(new RegExp(`slug: "${slug}",\\s*name: "([^"]+)"`))?.[1] ?? file;
    console.log(`\n${guideName} (${topics.length} topics)`);

    for (const [i, topic] of topics.entries()) {
      if (!force && isValid(out[topic.slug])) continue;
      process.stdout.write(`  [${i + 1}/${topics.length}] ${topic.title}\n`);
      const questions = await generateTopic(ai, guideName, topic);
      if (!questions) {
        failed++;
        console.warn("    FAILED, skipped (re-run to retry)");
        continue;
      }
      out[topic.slug] = questions;
      // Keep topic order stable in the file.
      const ordered = Object.fromEntries(topics.filter((t) => out[t.slug]).map((t) => [t.slug, out[t.slug]]));
      fs.writeFileSync(outFile, JSON.stringify(ordered, null, 2) + "\n");
    }
  }

  console.log(failed ? `\nDone with ${failed} topic(s) failed; re-run to retry them.` : "\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
