"use client";

import { Check, Lightbulb, RotateCcw, Target } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

import type { QuizResult } from "./quiz-data";
import { resultIcon } from "./quiz-icons";

interface ResultListProps {
  heading: string;
  items: readonly string[];
  icon: typeof Check;
}

function ResultList({
  heading,
  items,
  icon: Icon,
}: ResultListProps): ReactNode {
  return (
    <section className="rounded-xl border border-border p-4">
      <h4 className="text-sm font-semibold">{heading}</h4>
      <ul className="mt-3 flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm">
            <Icon
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <span className="leading-snug">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function QuizResultView({
  result,
  onRetake,
}: {
  result: QuizResult;
  onRetake: () => void;
}): ReactNode {
  const Icon = resultIcon(result.icon);
  return (
    <div className="quiz-enter flex flex-col gap-6 p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border text-foreground">
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-muted-foreground">Your work style</p>
          <h3 className="text-2xl font-semibold tracking-tight">
            {result.title}
          </h3>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {result.description}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ResultList heading="Strengths" items={result.strengths} icon={Check} />
        <ResultList
          heading="Growth areas"
          items={result.growth}
          icon={Target}
        />
      </div>
      <ResultList
        heading="Tips to thrive"
        items={result.tips}
        icon={Lightbulb}
      />

      <div>
        <Button
          variant="outline"
          size="sm"
          className="transition-transform active:scale-[0.97] motion-reduce:transition-none"
          onClick={onRetake}
        >
          <RotateCcw className="size-4" aria-hidden />
          Retake assessment
        </Button>
      </div>
    </div>
  );
}
