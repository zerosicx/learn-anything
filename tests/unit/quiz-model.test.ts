import { describe, expect, it } from "vitest";

import {
  advance,
  createQuizState,
  goBack,
  isLetter,
  pickWinner,
  progressPercent,
  scoreAnswers,
  selectAnswer,
  tallyAnswers,
} from "@/widgets/quiz/quiz-model";

describe("tallyAnswers", () => {
  it("counts each letter and ignores unanswered slots", () => {
    expect(tallyAnswers(["A", "B", "A", undefined, "D"])).toEqual({
      A: 2,
      B: 1,
      C: 0,
      D: 1,
    });
  });
});

describe("pickWinner", () => {
  it("returns the letter with the highest count", () => {
    expect(pickWinner({ A: 1, B: 0, C: 4, D: 1 })).toBe("C");
  });

  it("breaks ties in favour of the earlier letter", () => {
    expect(pickWinner({ A: 0, B: 2, C: 2, D: 1 })).toBe("B");
  });
});

describe("scoreAnswers", () => {
  it("maps a full answer sheet to an archetype letter", () => {
    expect(scoreAnswers(["D", "D", "A", "D", "B", "C"])).toBe("D");
  });
});

describe("isLetter", () => {
  it("accepts A-D only", () => {
    expect(isLetter("A")).toBe(true);
    expect(isLetter("E")).toBe(false);
    expect(isLetter(null)).toBe(false);
  });
});

describe("progressPercent", () => {
  it("is the rounded share of questions reached", () => {
    expect(progressPercent(0, 6)).toBe(17);
    expect(progressPercent(5, 6)).toBe(100);
  });
});

describe("quiz state transitions", () => {
  it("starts on the first question with no answers", () => {
    expect(createQuizState()).toEqual({ index: 0, answers: [] });
  });

  it("records the selected answer for the current question", () => {
    const state = selectAnswer(createQuizState(), "C");
    expect(state.answers[0]).toBe("C");
  });

  it("replaces an earlier selection on the same question", () => {
    const state = selectAnswer(selectAnswer(createQuizState(), "C"), "B");
    expect(state.answers).toEqual(["B"]);
  });

  it("does not advance until the current question is answered", () => {
    const result = advance(createQuizState(), 3);
    expect(result).toEqual({ kind: "blocked" });
  });

  it("advances to the next question once answered", () => {
    const result = advance(selectAnswer(createQuizState(), "A"), 3);
    expect(result).toEqual({
      kind: "next",
      state: { index: 1, answers: ["A"] },
    });
  });

  it("finishes with the winner after the last answer", () => {
    let state = createQuizState();
    for (const letter of ["B", "B", "A"] as const) {
      state = selectAnswer(state, letter);
      const result = advance(state, 3);
      if (result.kind === "next") state = result.state;
      else expect(result).toEqual({ kind: "done", winner: "B" });
    }
  });

  it("goes back while keeping earlier answers, and stops at the first question", () => {
    const answered = selectAnswer(createQuizState(), "A");
    const second = advance(answered, 3);
    if (second.kind !== "next") throw new Error("expected next");
    const back = goBack(second.state);
    expect(back).toEqual({ index: 0, answers: ["A"] });
    expect(goBack(back)).toEqual(back);
  });
});
