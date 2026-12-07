"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { QuizData } from "./quiz-data";
import { LETTERS, progressPercent, type Letter } from "./quiz-model";

const PRESS =
  "transition-transform active:scale-[0.97] motion-reduce:transition-none";

interface QuizQuestionProps {
  question: QuizData["questions"][number];
  index: number;
  total: number;
  selected: Letter | undefined;
  onSelect: (letter: Letter) => void;
  onBack: () => void;
  onNext: () => void;
}

function ProgressBar({ percent }: { percent: number }): ReactNode {
  return (
    <div
      role="progressbar"
      aria-label="Quiz progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-1 overflow-hidden rounded-full bg-muted"
    >
      <div
        className="quiz-progress-fill h-full w-full origin-left rounded-full bg-primary"
        style={{ transform: `scaleX(${String(percent / 100)})` }}
      />
    </div>
  );
}

interface OptionRowProps {
  letter: Letter;
  text: string;
  group: string;
  checked: boolean;
  onSelect: (letter: Letter) => void;
}

function OptionRow({
  letter,
  text,
  group,
  checked,
  onSelect,
}: OptionRowProps): ReactNode {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-background px-3 py-3 text-sm transition-colors duration-150 hover:border-primary/50",
        "has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
      )}
    >
      <input
        type="radio"
        name={group}
        value={letter}
        checked={checked}
        onChange={() => {
          onSelect(letter);
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border font-mono text-xs text-muted-foreground peer-checked:border-primary peer-checked:text-primary"
      >
        {letter}
      </span>
      <span className="leading-snug">{text}</span>
    </label>
  );
}

export function QuizQuestion({
  question,
  index,
  total,
  selected,
  onSelect,
  onBack,
  onNext,
}: QuizQuestionProps): ReactNode {
  const percent = progressPercent(index, total);
  const isLast = index === total - 1;

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{`Question ${String(index + 1)} of ${String(total)}`}</span>
          <span className="font-mono">{`${String(percent)}%`}</span>
        </div>
        <ProgressBar percent={percent} />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-4 text-xl font-semibold tracking-tight text-balance">
          {question.prompt}
        </legend>
        {LETTERS.map((letter) => (
          <OptionRow
            key={`${String(index)}:${letter}`}
            letter={letter}
            text={question.options[letter]}
            group={`question-${String(index)}`}
            checked={selected === letter}
            onSelect={onSelect}
          />
        ))}
      </fieldset>

      <div className="flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          className={PRESS}
          disabled={index === 0}
          onClick={onBack}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </Button>
        <Button
          size="sm"
          className={PRESS}
          disabled={selected === undefined}
          onClick={onNext}
        >
          {isLast ? "See results" : "Next"}
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
