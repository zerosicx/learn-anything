import { describe, expect, it } from "vitest";

import { parseQuizData } from "@/widgets/quiz/quiz-data";

import quiz from "../../content/quizzes/work-style.json";

describe("work-style content", () => {
  it("carries all six questions and four archetypes from the original quiz", () => {
    const data = parseQuizData(quiz);
    expect(data?.questions).toHaveLength(6);
    expect(Object.keys(data?.results ?? {}).sort()).toEqual([
      "A",
      "B",
      "C",
      "D",
    ]);
    expect(data?.results["B"]?.title).toBe("The Analyst");
  });
});

describe("parseQuizData", () => {
  it("rejects data that is not a quiz", () => {
    expect(parseQuizData({ questions: "nope" })).toBeNull();
    expect(parseQuizData(undefined)).toBeNull();
  });

  it("rejects a quiz that lacks a result for some answer letter", () => {
    const { A, ...rest } = quiz.results;
    expect(A).toBeDefined();
    expect(parseQuizData({ ...quiz, results: rest })).toBeNull();
  });
});
