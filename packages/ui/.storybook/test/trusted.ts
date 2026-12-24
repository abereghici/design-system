// Popover light dismiss, close watchers and :focus-visible react only to trusted input, which user-event's synthetic events are not; Playwright's are.
export async function trusted() {
  const { userEvent } = await import("vitest/browser");

  return userEvent;
}

/**
 * Replays what WebKit delivers when Enter confirms an IME composition: `compositionend`, then the
 * Enter keydown with `isComposing` already false (WebKit bug 165004). Playwright has no IME input.
 */
export function confirmComposition(target: Element) {
  target.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
  );
}

/**
 * Deletes the last character as Android's keyboards do: an `input` event, after a keydown that
 * doesn't name the key (https://w3c.github.io/uievents/#determine-keydown-keyup-keyCode).
 */
export function deleteWithoutKey(input: HTMLInputElement) {
  input.setRangeText("", input.value.length - 1, input.value.length);
  input.dispatchEvent(
    new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }),
  );
}

/** Moves the pointer off the story so hover state never leaks between proofs. */
export async function parkPointer() {
  // vitest/browser throws when imported outside Vitest, e.g. when the Storybook UI renders the story.
  const user = await trusted().catch(() => null);

  await user?.hover(document.body, { position: { x: 0, y: 0 } });
}
