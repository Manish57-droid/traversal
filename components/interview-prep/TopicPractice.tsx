"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Target, XCircle } from "lucide-react";
import type { PracticeQuestion } from "@/lib/interview-guides/shared";
import AnswerContent from "./AnswerContent";

// The practice set after a topic's theory: every question visible at once,
// answered by clicking an option, with the explanation revealed right away.
// Purely client-side: nothing is saved.
export default function TopicPractice({ questions, topicSlug }: { questions: PracticeQuestion[]; topicSlug: string }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));

  // New topic page = fresh attempt.
  useEffect(() => {
    setPicked(questions.map(() => null));
  }, [topicSlug, questions]);

  if (questions.length === 0) return null;

  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;
  const done = answered === questions.length;

  return (
    <section aria-labelledby="practice-heading" className="card px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="practice-heading" className="flex items-center gap-2 font-display text-xl text-fg">
            <Target className="h-5 w-5 text-accent" />
            Practice questions
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            {questions.length} questions on this topic. Pick an answer to see the explanation.
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl text-fg">
            {correct}
            <span className="text-base text-fg-muted"> / {questions.length}</span>
          </p>
          <p className="text-xs text-fg-subtle">{answered} answered</p>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>

      <ol className="mt-6 space-y-6">
        {questions.map((q, qi) => {
          const choice = picked[qi];
          const revealed = choice !== null;
          return (
            <li key={qi} className="border-t border-line/60 pt-5 first:border-0 first:pt-0">
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs text-fg-muted">
                  {qi + 1}
                </span>
                <div className="min-w-0 flex-1 [&_p]:text-fg">
                  <AnswerContent content={q.question} />
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 pl-9 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const isAnswer = oi === q.answer;
                  const isPicked = oi === choice;
                  let style = "border-line/70 hover:border-accent/50 hover:bg-surface-2/50";
                  if (revealed && isAnswer) style = "border-success/60 bg-success/10";
                  else if (revealed && isPicked) style = "border-warn/60 bg-warn/10";
                  else if (revealed) style = "border-line/50 opacity-70";
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={revealed}
                      onClick={() => setPicked((prev) => prev.map((p, i) => (i === qi ? oi : p)))}
                      className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left transition-colors disabled:cursor-default ${style}`}
                    >
                      <span className="mt-0.5 text-xs font-semibold text-fg-subtle">{String.fromCharCode(65 + oi)}.</span>
                      <span className="min-w-0 flex-1 [&_p]:text-fg [&_pre]:my-0">
                        <AnswerContent content={opt} />
                      </span>
                      {revealed && isAnswer && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />}
                      {revealed && isPicked && !isAnswer && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div className="ml-9 mt-3 rounded-lg border border-line/60 bg-surface-2/50 px-4 py-3">
                  <p className={`mb-1 text-xs font-semibold ${choice === q.answer ? "text-success" : "text-warn"}`}>
                    {choice === q.answer ? "Correct" : `Not quite: the answer is ${String.fromCharCode(65 + q.answer)}`}
                  </p>
                  <AnswerContent content={q.explanation} />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {done && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3">
          <p className="text-sm text-fg">
            You scored <strong>{correct} / {questions.length}</strong>
            {correct === questions.length ? " — perfect!" : correct >= questions.length * 0.7 ? " — nicely done." : ". Re-read the theory above and try again."}
          </p>
          <button
            type="button"
            onClick={() => setPicked(questions.map(() => null))}
            className="btn-secondary py-1.5 text-sm"
          >
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
        </div>
      )}
    </section>
  );
}
