"use client";

import { useEffect, useRef } from "react";

// Six single-digit boxes with auto-advance, backspace-to-previous,
// arrow-key navigation and paste of a full code. Controlled: `value`
// is the digits typed so far (0–6 chars).
export default function OtpInput({
  value,
  onChange,
  disabled,
  autoFocus = true,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  function focus(i: number) {
    refs.current[Math.max(0, Math.min(5, i))]?.focus();
  }

  function setDigit(i: number, digit: string) {
    const chars = value.padEnd(6, " ").split("");
    chars[i] = digit || " ";
    onChange(chars.join("").replace(/ +$/, "").replace(/ /g, ""));
  }

  return (
    <div className="flex justify-between gap-2" role="group" aria-label="6-digit verification code">
      {Array.from({ length: 6 }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit ${i + 1}`}
          value={value[i] ?? ""}
          className="input h-12 w-full min-w-0 px-0 text-center font-mono text-xl"
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            if (!d) return;
            setDigit(i, d);
            focus(i + 1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              if (value[i]) setDigit(i, "");
              else {
                setDigit(i - 1, "");
                focus(i - 1);
              }
            } else if (e.key === "ArrowLeft") focus(i - 1);
            else if (e.key === "ArrowRight") focus(i + 1);
          }}
          onPaste={(e) => {
            const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (!digits) return;
            e.preventDefault();
            onChange(digits);
            focus(digits.length >= 6 ? 5 : digits.length);
          }}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
