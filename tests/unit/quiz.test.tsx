import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import QuizWidget from "@/widgets/quiz/quiz";

import quiz from "../../content/quizzes/work-style.json";

const STORAGE_KEY = "workStyleResult";

function radio(index: number): HTMLElement {
  const element = screen.getAllByRole("radio")[index];
  if (!element) throw new Error(`no radio at ${String(index)}`);
  return element;
}

function answerAll(optionIndex: number): void {
  for (let question = 0; question < quiz.questions.length; question += 1) {
    fireEvent.click(radio(optionIndex));
    fireEvent.click(screen.getByRole("button", { name: /next|see results/i }));
  }
}

describe("QuizWidget", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("opens on an intro with the question count", () => {
    render(<QuizWidget data={quiz} />);
    expect(
      screen.getByRole("button", { name: /begin assessment/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/6 questions/i)).toBeInTheDocument();
  });

  it("disables Next until an option is chosen, and Back on the first question", () => {
    render(<QuizWidget data={quiz} />);
    fireEvent.click(screen.getByRole("button", { name: /begin assessment/i }));
    expect(screen.getByText("Question 1 of 6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /back/i })).toBeDisabled();
    fireEvent.click(radio(0));
    expect(screen.getByRole("button", { name: /next/i })).toBeEnabled();
  });

  it("restores the earlier choice when going back", () => {
    render(<QuizWidget data={quiz} />);
    fireEvent.click(screen.getByRole("button", { name: /begin assessment/i }));
    fireEvent.click(radio(2));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getAllByRole("radio")[2]).toBeChecked();
  });

  it("scores a full run, shows the archetype and saves the letter", () => {
    render(<QuizWidget data={quiz} />);
    fireEvent.click(screen.getByRole("button", { name: /begin assessment/i }));
    answerAll(3);
    expect(
      screen.getByRole("heading", { name: "The Visionary" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("D");
  });

  it("shows a saved result on load and clears it on retake", () => {
    window.localStorage.setItem(STORAGE_KEY, "B");
    render(<QuizWidget data={quiz} />);
    expect(
      screen.getByRole("heading", { name: "The Analyst" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /retake/i }));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByText("Question 1 of 6")).toBeInTheDocument();
  });

  it("ignores a saved value that is not an archetype", () => {
    window.localStorage.setItem(STORAGE_KEY, "Z");
    render(<QuizWidget data={quiz} />);
    expect(
      screen.getByRole("button", { name: /begin assessment/i }),
    ).toBeInTheDocument();
  });

  it("explains itself when handed invalid data", () => {
    render(<QuizWidget data={{ nope: true }} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/quiz data/i);
  });
});
