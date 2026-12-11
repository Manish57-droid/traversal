// Runs student code on Wandbox (https://wandbox.org), a free public online
// compiler with a JSON API. It is called straight from the student's
// browser (Wandbox allows any origin): code never runs on our servers,
// nothing needs to be installed or hosted, and because Wandbox rate-limits
// per IP, each student gets their own allowance instead of the whole class
// sharing the server's.
//
// Compiler names change as Wandbox upgrades, so instead of hard-coding them
// we read /api/list.json (about 5 KB gzipped) once a day and pick the newest stable compiler per
// language (with a known-good fallback if the list can't be fetched).

import { CODE_LANGUAGES, type CodeLanguage } from "./codeLanguages";

export interface RunResult {
  stdout: string;
  stderr: string;
  /** Set when the program failed to compile; nothing was run. */
  compileError: string | null;
  /** Compiler warnings for a program that did compile. */
  compilerOutput: string;
  exitCode: number | null;
  /** Set when the sandbox killed the program (time / memory limit). */
  signal: string | null;
  /** Which compiler ran the code, e.g. "gcc 13.2.0". */
  compiler: string;
}

const WANDBOX_URL = (process.env.NEXT_PUBLIC_WANDBOX_URL || "https://wandbox.org").replace(/\/+$/, "");
const MAX_OUTPUT_CHARS = 20000;
const LIST_TTL_MS = 24 * 60 * 60 * 1000;
/** Wandbox has no short per-run time limit (an infinite loop just hangs
 * until its gateway gives up at ~60s), so we stop waiting ourselves. */
export const RUN_TIMEOUT_MS = 25000;

interface CompilerRule {
  language: string; // Wandbox's "language" field
  match: RegExp; // which compiler names are acceptable
  fallback: string;
  options?: string;
}

const RULES: Record<CodeLanguage, CompilerRule> = {
  c: { language: "C", match: /^gcc-\d[\d.]*-c$/, fallback: "gcc-13.2.0-c", options: "warning" },
  cpp: { language: "C++", match: /^gcc-\d[\d.]*$/, fallback: "gcc-13.2.0", options: "warning" },
  python: { language: "Python", match: /^cpython-3\.\d+\.\d+$/, fallback: "cpython-3.12.16" },
  java: { language: "Java", match: /^openjdk-jdk-\d+/, fallback: "openjdk-jdk-22+36" },
  javascript: { language: "JavaScript", match: /^nodejs-\d[\d.]*$/, fallback: "nodejs-20.17.0" },
};

type CompilerChoice = { at: number; names: Record<CodeLanguage, string> };
const CHOICE_KEY = "code-playground:compilers";

let chosen: CompilerChoice | null = null;

function loadChoice(): CompilerChoice | null {
  if (chosen) return chosen;
  try {
    const saved = JSON.parse(localStorage.getItem(CHOICE_KEY) || "null");
    if (saved && typeof saved.at === "number" && CODE_LANGUAGES.every((l) => typeof saved.names?.[l] === "string")) {
      return (chosen = saved);
    }
  } catch {}
  return null;
}

/** Compares dotted version numbers inside compiler names, newest first. */
function byVersionDesc(a: string, b: string) {
  const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
  const x = nums(a);
  const y = nums(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (y[i] ?? 0) - (x[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

async function compilerNames(): Promise<Record<CodeLanguage, string>> {
  const cached = loadChoice();
  if (cached && Date.now() - cached.at < LIST_TTL_MS) return cached.names;

  const names = Object.fromEntries(CODE_LANGUAGES.map((l) => [l, RULES[l].fallback])) as Record<CodeLanguage, string>;
  try {
    const res = await fetch(`${WANDBOX_URL}/api/list.json`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const list: { name: string; language: string }[] = await res.json();
    for (const lang of CODE_LANGUAGES) {
      const rule = RULES[lang];
      const candidates = list
        .filter((c) => c.language === rule.language && rule.match.test(c.name))
        .map((c) => c.name)
        .sort(byVersionDesc);
      if (candidates[0]) names[lang] = candidates[0];
    }
    chosen = { at: Date.now(), names };
    try {
      localStorage.setItem(CHOICE_KEY, JSON.stringify(chosen));
    } catch {}
  } catch {
    // Use the last known choice, else the fallbacks; retry on the next run.
    if (cached) return cached.names;
  }
  return names;
}

/** Wandbox compiles Java as prog.java, so a top-level `public class` would
 * fail with "should be declared in a file named Main.java". Dropping the
 * `public` modifier from top-level classes is harmless and fixes that. */
function prepareSource(language: CodeLanguage, source: string) {
  if (language !== "java") return source;
  return source.replace(/^(\s*)public\s+((?:final\s+|abstract\s+)*class\s)/gm, "$1$2");
}

const clip = (s: string | undefined) => (s ?? "").slice(0, MAX_OUTPUT_CHARS);
const prettyCompiler = (name: string) => name.replace(/-c$/, "").replace(/^cpython/, "python").replace(/-/g, " ");

export async function runCode(language: CodeLanguage, source: string, stdin: string): Promise<RunResult> {
  const compiler = (await compilerNames())[language];
  const deadline = AbortSignal.timeout(RUN_TIMEOUT_MS);
  const post = () =>
    fetch(`${WANDBOX_URL}/api/compile.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        compiler,
        code: prepareSource(language, source),
        stdin,
        options: RULES[language].options ?? "",
        save: false,
      }),
      cache: "no-store",
      signal: deadline,
    });
  const send = () =>
    post().catch((err) => {
      if (err?.name === "TimeoutError" || err?.name === "AbortError") {
        throw new Error(
          `No result after ${RUN_TIMEOUT_MS / 1000}s. Check your code for an infinite loop, or try again if the compiler service is busy.`
        );
      }
      throw new Error("Couldn't reach the online compiler (wandbox.org). Check your internet connection and try again.");
    });

  let res = await send();
  // Wandbox rate-limits bursts of requests from one IP: wait briefly and
  // retry once before giving up.
  if (res.status === 429) {
    await new Promise((r) => setTimeout(r, 2000));
    res = await send();
  }

  if (res.status === 429) {
    throw new Error("The online compiler is busy right now. Wait a few seconds and press Run again.");
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`The online compiler responded ${res.status}${text ? `: ${text.slice(0, 200)}` : ""}`);
  }
  const data = await res.json();

  const status = data.status === undefined || data.status === "" ? null : Number(data.status);
  const signal = data.signal ? String(data.signal) : null;
  const compilerError = clip(data.compiler_error);
  const programOutput = clip(data.program_output);
  const programError = clip(data.program_error);

  // A compile failure leaves the program output empty and a non-zero status.
  const failedToCompile =
    status !== 0 && !programOutput && !programError && !signal && /error/i.test(compilerError);

  return {
    stdout: failedToCompile ? "" : programOutput,
    stderr: failedToCompile ? "" : programError,
    compileError: failedToCompile ? compilerError : null,
    compilerOutput: failedToCompile ? "" : compilerError,
    exitCode: status,
    signal,
    compiler: prettyCompiler(compiler),
  };
}
