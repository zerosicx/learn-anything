"use client";

import { ArrowRight } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useLocalStorageItem } from "@/lib/use-local-storage";
import type { WidgetProps } from "@/widgets/types";

import { parseQuizData } from "./quiz-data";
import {
  advance,
  createQuizState,
  goBack,
  isLetter,
  selectAnswer,
  type QuizState,
} from "./quiz-model";
import { QuizQuestion } from "./quiz-question";
import { QuizResultView } from "./quiz-result";

const STORAGE_KEY = "workStyleResult";

function Frame({ children }: { children: ReactNode }): ReactNode {
  return (
    <section
      aria-label="Work-style assessment"
      className="not-prose my-6 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
        <h2 className="text-sm font-medium">Work-style assessment</h2>
        <span className="text-xs font-medium tracking-tight text-primary">
          Interactive
        </span>
      </div>
      {children}
    </section>
  );
}

function Intro({
  total,
  onBegin,
}: {
  total: number;
  onBegin: () => void;
}): ReactNode {
  return (
    <div className="quiz-enter flex flex-col items-start gap-4 p-5 sm:p-6">
      <h3 className="text-2xl font-semibold tracking-tight text-balance">
        Discover your work style
      </h3>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
        Understand how you approach work, collaborate with others, and make
        decisions.
      </p>
      <p className="text-xs text-muted-foreground">
        {`${String(total)} questions · about 2 minutes`}
      </p>
      <Button
        size="sm"
        className="transition-transform active:scale-[0.97] motion-reduce:transition-none"
        onClick={onBegin}
      >
        Begin assessment
        <ArrowRight className="size-4" aria-hidden />
      </Button>
    </div>
  );
}

export default function QuizWidget({ data }: WidgetProps): ReactNode {
  const quiz = parseQuizData(data);
  const [saved, setSaved] = useLocalStorageItem(STORAGE_KEY);
  const [state, setState] = useState<QuizState | null>(null);

  if (!quiz) {
    return (
      <Frame>
        <p role="alert" className="p-5 text-sm text-muted-foreground">
          This quiz could not load: the quiz data is missing or invalid.
        </p>
      </Frame>
    );
  }

  const total = quiz.questions.length;
  const question = state ? quiz.questions[state.index] : undefined;

  if (state && question) {
    return (
      <Frame>
        <QuizQuestion
          question={question}
          index={state.index}
          total={total}
          selected={state.answers[state.index]}
          onSelect={(letter) => {
            setState(selectAnswer(state, letter));
          }}
          onBack={() => {
            setState(goBack(state));
          }}
          onNext={() => {
            const result = advance(state, total);
            if (result.kind === "next") setState(result.state);
            if (result.kind === "done") {
              setSaved(result.winner);
              setState(null);
            }
          }}
        />
      </Frame>
    );
  }

  const savedResult = isLetter(saved) ? quiz.results[saved] : undefined;
  if (savedResult) {
    return (
      <Frame>
        <QuizResultView
          result={savedResult}
          onRetake={() => {
            setSaved(null);
            setState(createQuizState());
          }}
        />
      </Frame>
    );
  }

  return (
    <Frame>
      <Intro
        total={total}
        onBegin={() => {
          setState(createQuizState());
        }}
      />
    </Frame>
  );
}
