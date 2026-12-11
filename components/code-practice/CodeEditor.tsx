"use client";

import { useRef, type KeyboardEvent } from "react";

const INDENT = "    ";

// A lightweight code editor: a monospace textarea with line numbers,
// Tab / Shift+Tab indentation and auto-indent on Enter. No extra
// dependency needed.
export default function CodeEditor({
  value,
  onChange,
  onSubmitShortcut,
  className = "h-[440px]",
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmitShortcut?: () => void;
  /** Sizing classes for the outer box. */
  className?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lineCount = value.split("\n").length;

  function replaceRange(start: number, end: number, text: string, cursorStart: number, cursorEnd = cursorStart) {
    const el = textareaRef.current;
    if (!el) return;
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => el.setSelectionRange(cursorStart, cursorEnd));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    const { selectionStart: start, selectionEnd: end } = el;

    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSubmitShortcut?.();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      if (start === end && !e.shiftKey) {
        replaceRange(start, end, INDENT, start + INDENT.length);
        return;
      }
      // Indent / outdent every selected line.
      const block = value.slice(lineStart, end);
      const lines = block.split("\n");
      const changed = e.shiftKey
        ? lines.map((l) => l.replace(new RegExp(`^ {1,${INDENT.length}}`), ""))
        : lines.map((l) => INDENT + l);
      const text = changed.join("\n");
      const firstDelta = changed[0].length - lines[0].length;
      replaceRange(lineStart, end, text, Math.max(lineStart, start + firstDelta), lineStart + text.length);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const currentIndent = value.slice(lineStart, start).match(/^\s*/)?.[0] ?? "";
      const before = value.slice(0, start).trimEnd();
      const extra = /[{([:]$/.test(before) ? INDENT : "";
      const insert = "\n" + currentIndent + extra;
      // Between brackets: put the closing one on its own line.
      if (extra && /^[\])}]/.test(value.slice(end))) {
        const tail = "\n" + currentIndent;
        replaceRange(start, end, insert + tail, start + insert.length);
      } else {
        replaceRange(start, end, insert, start + insert.length);
      }
    }
  }

  return (
    <div className={`flex ${className} overflow-hidden rounded-lg border border-line bg-bg font-mono text-[13px] leading-6 focus-within:border-success/60`}>
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="select-none overflow-hidden border-r border-line/70 bg-surface-2/60 px-2 py-3 text-right text-fg-subtle"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={(e) => {
          if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-label="Code editor"
        className="flex-1 resize-none whitespace-pre bg-transparent px-3 py-3 text-fg outline-none [tab-size:4]"
      />
    </div>
  );
}
