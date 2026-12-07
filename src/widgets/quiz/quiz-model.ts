export type Letter = "A" | "B" | "C" | "D";

export const LETTERS: readonly Letter[] = ["A", "B", "C", "D"];

type Tally = Record<Letter, number>;

export function isLetter(value: unknown): value is Letter {
  return LETTERS.some((letter) => letter === value);
}

export function tallyAnswers(answers: readonly (Letter | undefined)[]): Tally {
  const tally: Tally = { A: 0, B: 0, C: 0, D: 0 };
  for (const answer of answers) {
    if (answer) tally[answer] += 1;
  }
  return tally;
}

/** Highest count wins; a tie goes to the earlier letter. */
export function pickWinner(tally: Tally): Letter {
  let winner: Letter = "A";
  for (const letter of LETTERS) {
    if (tally[letter] > tally[winner]) winner = letter;
  }
  return winner;
}

export function scoreAnswers(answers: readonly (Letter | undefined)[]): Letter {
  return pickWinner(tallyAnswers(answers));
}

export function progressPercent(index: number, total: number): number {
  return Math.round(((index + 1) / total) * 100);
}

export interface QuizState {
  index: number;
  answers: readonly (Letter | undefined)[];
}

type AdvanceResult =
  | { kind: "blocked" }
  | { kind: "next"; state: QuizState }
  | { kind: "done"; winner: Letter };

export function createQuizState(): QuizState {
  return { index: 0, answers: [] };
}

export function selectAnswer(state: QuizState, letter: Letter): QuizState {
  const answers = [...state.answers];
  answers[state.index] = letter;
  return { ...state, answers };
}

export function advance(state: QuizState, total: number): AdvanceResult {
  if (!state.answers[state.index]) return { kind: "blocked" };
  if (state.index < total - 1) {
    return { kind: "next", state: { ...state, index: state.index + 1 } };
  }
  return { kind: "done", winner: scoreAnswers(state.answers) };
}

export function goBack(state: QuizState): QuizState {
  return state.index === 0 ? state : { ...state, index: state.index - 1 };
}
