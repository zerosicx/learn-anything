import { z } from "zod";

import { LETTERS } from "./quiz-model";

/*
  The slice of the quiz content item this widget reads. It arrives from the
  detail page as `unknown` (widget contract), so it is validated here. The
  content schema itself lives behind the server-only `@/content` barrel, which a
  client widget cannot import at runtime.
*/
const quizDataSchema = z.object({
  questions: z
    .array(
      z.object({
        prompt: z.string().min(1),
        options: z.object({
          A: z.string().min(1),
          B: z.string().min(1),
          C: z.string().min(1),
          D: z.string().min(1),
        }),
      }),
    )
    .min(1),
  results: z
    .record(
      z.string(),
      z.object({
        title: z.string().min(1),
        icon: z.string().min(1),
        description: z.string().min(1),
        strengths: z.array(z.string()),
        growth: z.array(z.string()),
        tips: z.array(z.string()),
      }),
    )
    .refine((results) => LETTERS.every((letter) => letter in results), {
      message: "results must cover every answer letter",
    }),
});

export type QuizData = z.infer<typeof quizDataSchema>;
export type QuizResult = QuizData["results"][string];

export function parseQuizData(data: unknown): QuizData | null {
  const parsed = quizDataSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}
