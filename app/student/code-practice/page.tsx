"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Loader2, Play, RotateCcw, Terminal, XCircle } from "lucide-react";
import CodeEditor from "@/components/code-practice/CodeEditor";
import { CODE_LANGUAGES, LANGUAGE_LABELS, STARTER_CODE, type CodeLanguage } from "@/lib/codeLanguages";
import { runCode, type RunResult } from "@/lib/codeRunner";

// Drafts live only in this browser (localStorage) so a refresh doesn't wipe
// the student's code. Running sends it from the browser straight to
// Wandbox (see lib/codeRunner.ts); nothing goes to our database.
const DRAFT_KEY = (lang: CodeLanguage) => `code-playground:${lang}`;
const LANG_KEY = "code-playground:language";

const TONE_CLASS = { success: "text-success", warn: "text-warn", error: "text-red-500" } as const;

// A free-form online compiler: pick a language, write any program, give it
// input and see what it prints.
export default function CodePracticePage() {
  const [language, setLanguage] = useState<CodeLanguage>("cpp");
  const [sources, setSources] = useState<Record<CodeLanguage, string>>({ ...STARTER_CODE });
  const [stdin, setStdin] = useState("");
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<RunResult | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Restore drafts after mount (localStorage isn't available during SSR).
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang && (CODE_LANGUAGES as readonly string[]).includes(savedLang)) setLanguage(savedLang as CodeLanguage);
      setSources((prev) => {
        const next = { ...prev };
        for (const l of CODE_LANGUAGES) {
          const draft = localStorage.getItem(DRAFT_KEY(l));
          if (draft) next[l] = draft;
        }
        return next;
      });
    } catch {
      // Storage blocked: just use the templates.
    }
  }, []);

  const source = sources[language];

  function updateSource(next: string) {
    setSources((prev) => ({ ...prev, [language]: next }));
    try {
      localStorage.setItem(DRAFT_KEY(language), next);
    } catch {}
  }

  function changeLanguage(next: CodeLanguage) {
    setLanguage(next);
    setOutput(null);
    setError(null);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
  }

  function resetCode() {
    if (source !== STARTER_CODE[language] && !confirm(`Replace your ${LANGUAGE_LABELS[language]} code with the starter template?`)) return;
    setSources((prev) => ({ ...prev, [language]: STARTER_CODE[language] }));
    try {
      localStorage.removeItem(DRAFT_KEY(language));
    } catch {}
  }

  async function run() {
    if (running) return;
    setRunning(true);
    setError(null);
    setOutput(null);
    const started = performance.now();
    try {
      if (!source.trim()) throw new Error("Write some code first.");
      setOutput(await runCode(language, source, stdin));
      setElapsed(performance.now() - started);
    } catch (err: any) {
      setError(err?.message || "Couldn't run the code. Try again.");
    } finally {
      setRunning(false);
    }
  }

  const status = !output
    ? null
    : output.compileError
    ? { tone: "error" as const, Icon: XCircle, label: "Compilation error" }
    : output.signal
    ? { tone: "warn" as const, Icon: Clock, label: `Stopped (${output.signal}): time or memory limit` }
    : output.exitCode !== 0 && output.exitCode !== null
    ? { tone: "error" as const, Icon: AlertTriangle, label: `Exited with code ${output.exitCode}` }
    : { tone: "success" as const, Icon: CheckCircle2, label: "Ran successfully" };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-fg sm:text-3xl">Code practice</h1>
        <p className="mt-1 text-sm text-fg-muted">
          An online compiler for C, C++, Python, Java and JavaScript. Write any program, give it input, and run it to
          see the output. Your draft stays in this browser only.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Editor */}
        <div className="card min-w-0 space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="language">
              Language
            </label>
            <select
              id="language"
              className="input w-auto py-1.5 text-sm"
              value={language}
              onChange={(e) => changeLanguage(e.target.value as CodeLanguage)}
            >
              {CODE_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {LANGUAGE_LABELS[l]}
                </option>
              ))}
            </select>
            <button type="button" onClick={resetCode} className="btn-secondary py-1.5 text-sm" title="Restore the starter template">
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden text-xs text-fg-subtle sm:inline">Ctrl + Enter to run</span>
              <button type="button" onClick={run} disabled={running} className="btn-primary py-1.5 text-sm">
                {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {running ? "Running…" : "Run"}
              </button>
            </div>
          </div>
          <CodeEditor value={source} onChange={updateSource} onSubmitShortcut={run} className="h-[60vh] min-h-[360px]" />
          {language === "java" && <p className="text-xs text-fg-subtle">Java: put your main method in a class named Main.</p>}
        </div>

        {/* Input + output */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="card space-y-2 p-4">
            <label htmlFor="stdin" className="block text-sm font-medium text-fg">
              Input (stdin)
            </label>
            <textarea
              id="stdin"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={6}
              spellCheck={false}
              className="input resize-y font-mono text-xs"
              placeholder="Type the input your program reads, if any…"
            />
          </div>

          <div className="card flex min-h-[260px] flex-1 flex-col p-4">
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="flex items-center gap-2 text-sm font-medium text-fg">
                <Terminal className="h-4 w-4 text-fg-muted" />
                Output
              </h2>
              {status && (
                <span className={`flex items-center gap-1 text-xs font-medium ${TONE_CLASS[status.tone]}`}>
                  <status.Icon className="h-3.5 w-3.5" />
                  {status.label}
                </span>
              )}
              {output && (
                <span className="ml-auto text-xs text-fg-subtle">
                  {output.compiler}
                  {elapsed !== null && ` · ${(elapsed / 1000).toFixed(1)}s`}
                </span>
              )}
            </div>

            {running ? (
              <div className="flex flex-1 items-center justify-center gap-2 text-sm text-fg-muted">
                <Loader2 className="h-4 w-4 animate-spin" /> Compiling and running…
              </div>
            ) : error ? (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>
            ) : !output ? (
              <div className="flex flex-1 items-center justify-center text-center text-sm text-fg-subtle">
                Press Run to see your program&apos;s output here.
              </div>
            ) : output.compileError ? (
              <OutputBlock text={output.compileError} tone="error" />
            ) : (
              <div className="space-y-3">
                <OutputBlock text={output.stdout} placeholder="(no output)" />
                {output.stderr && <OutputBlock label="stderr" text={output.stderr} tone="error" />}
                {output.compilerOutput && <OutputBlock label="Compiler warnings" text={output.compilerOutput} tone="warn" />}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OutputBlock({
  label,
  text,
  tone,
  placeholder,
}: {
  label?: string;
  text: string;
  tone?: "error" | "warn";
  placeholder?: string;
}) {
  const color = tone === "error" ? "text-red-500" : tone === "warn" ? "text-warn" : "text-fg";
  return (
    <div>
      {label && <div className="mb-1 text-xs font-medium uppercase tracking-wide text-fg-subtle">{label}</div>}
      <pre
        className={`max-h-[40vh] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line bg-bg p-3 font-mono text-xs ${
          text ? color : "italic text-fg-subtle"
        }`}
      >
        {text || placeholder}
      </pre>
    </div>
  );
}
