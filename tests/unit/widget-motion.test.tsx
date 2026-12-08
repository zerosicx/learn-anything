import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import QuizWidget from "@/widgets/quiz/quiz";
import { widgetRegistry } from "@/widgets/registry";

import workStyle from "../../content/quizzes/work-style.json";

/** Buttons rendered through the shared `Button`, which owns press and hover motion. */
function sharedButtons(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>('[data-slot="button"]'),
  );
}

function expectSharedMotion(buttons: HTMLElement[]): void {
  for (const button of buttons) {
    expect(button).toHaveClass("transition", "duration-150", "ease-out");
    expect(button).not.toHaveClass("transition-transform");
  }
}

describe("widget buttons", () => {
  const dsaKeys = Object.keys(widgetRegistry).filter((key) =>
    key.startsWith("dsa:"),
  );

  it.each(dsaKeys)("%s keeps the shared button motion", async (key) => {
    const loader = widgetRegistry[key];
    if (!loader) throw new Error(`no loader for ${key}`);
    const { default: Widget } = await loader();
    const { container } = render(<Widget />);
    expectSharedMotion(sharedButtons(container));
  });

  it("the quiz keeps the shared button motion on every screen", async () => {
    const user = userEvent.setup();
    const { container } = render(<QuizWidget data={workStyle} />);
    expectSharedMotion(sharedButtons(container));

    await user.click(screen.getByRole("button", { name: /begin/i }));
    expect(sharedButtons(container)).toHaveLength(2);
    expectSharedMotion(sharedButtons(container));

    for (
      let answered = 0;
      answered < workStyle.questions.length;
      answered += 1
    ) {
      await user.click(screen.getAllByRole("radio")[0] ?? document.body);
      await user.click(
        screen.getByRole("button", { name: /^(next|see results)$/i }),
      );
    }
    expect(screen.getByRole("button", { name: /retake/i })).toBeInTheDocument();
    expectSharedMotion(sharedButtons(container));
  });
});
