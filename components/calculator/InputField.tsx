"use client";

import { useRef } from "react";
import type { CalculatorInput } from "@/types/calculator";

interface InputFieldProps {
  input: CalculatorInput;
  value: number | string;
  error?: string;
  onChange: (name: string, value: number | string) => void;
}

export function InputField({ input, value, error, onChange }: InputFieldProps) {
  const { name, label, type, min, max, step = 1, unit, options, placeholder } = input;
  const errorId = `${name}-error`;

  if (type === "slider") {
    const numValue = typeof value === "number" ? value : Number(value);
    const minVal = min ?? 0;
    const maxVal = max ?? 100;

    return (
      <div className="flex flex-col gap-1">
        <label className="text-sm text-text-body" htmlFor={name}>
          {label}
        </label>
        <div className="flex items-center gap-3">
          <input
            id={name}
            type="range"
            min={minVal}
            max={maxVal}
            step={step}
            value={numValue}
            aria-label={label}
            aria-valuetext={unit ? `${numValue} ${unit}` : String(numValue)}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => onChange(name, Number(e.target.value))}
            className="flex-1 h-2 appearance-none bg-bg-elevated rounded-full cursor-pointer accent-accent
              focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
              [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2
              [&::-webkit-slider-thumb]:border-bg-surface [&::-webkit-slider-thumb]:shadow
              [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-accent
              [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-bg-surface"
          />
          <span className="text-sm text-text-primary min-w-[4rem] text-right">
            {numValue}{unit ? ` ${unit}` : ""}
          </span>
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-xs text-error mt-1">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (type === "radio") {
    const opts = options ?? [];
    const currentIndex = opts.findIndex((o) => String(o.value) === String(value));
    const radioRefs = useRef<(HTMLDivElement | null)[]>([]);

    const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
      let next = idx;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        next = (idx + 1) % opts.length;
        e.preventDefault();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        next = (idx - 1 + opts.length) % opts.length;
        e.preventDefault();
      } else if (e.key === " " || e.key === "Enter") {
        onChange(name, opts[idx].value);
        e.preventDefault();
        return;
      }
      if (next !== idx) {
        onChange(name, opts[next].value);
        radioRefs.current[next]?.focus();
      }
    };

    return (
      <div className="flex flex-col gap-1">
        <span className="text-sm text-text-body">{label}</span>
        <div
          role="radiogroup"
          aria-label={label}
          aria-describedby={error ? errorId : undefined}
          className="flex flex-wrap gap-2"
        >
          {opts.map((opt, idx) => {
            const isChecked = String(opt.value) === String(value);
            return (
              <div
                key={String(opt.value)}
                ref={(el) => { radioRefs.current[idx] = el; }}
                role="radio"
                aria-checked={isChecked}
                tabIndex={isChecked || (currentIndex === -1 && idx === 0) ? 0 : -1}
                className={`px-3 py-1.5 rounded-pill text-sm cursor-pointer border transition-colors select-none
                  ${isChecked
                    ? "bg-accent text-white border-accent"
                    : "bg-bg-elevated text-text-body border-border hover:border-accent-hover"
                  }`}
                onClick={() => onChange(name, opt.value)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                {opt.label}
              </div>
            );
          })}
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-xs text-error mt-1">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (type === "select") {
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={name} className="text-sm text-text-body">
          {label}
        </label>
        <select
          id={name}
          name={name}
          value={String(value)}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => onChange(name, e.target.value)}
          className={`w-full px-3 py-2 rounded-input bg-bg-input text-text-primary border transition-colors
            focus:outline-none focus:border-border-active
            ${error ? "border-error" : "border-border"}`}
        >
          {(options ?? []).map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <p id={errorId} role="alert" className="text-xs text-error mt-1">
            {error}
          </p>
        )}
      </div>
    );
  }

  // type === "number"
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm text-text-body">
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={name}
          type="number"
          name={name}
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => {
            const raw = e.target.value;
            const parsed = parseFloat(raw);
            onChange(name, isNaN(parsed) ? raw : parsed);
          }}
          className={`w-full px-3 py-2 rounded-input bg-bg-input text-text-primary border transition-colors
            focus:outline-none focus:border-border-active
            ${unit ? "pr-12" : ""}
            ${error ? "border-error" : "border-border"}`}
        />
        {unit && (
          <span className="absolute right-3 text-sm text-text-secondary pointer-events-none">
            {unit}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-error mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
