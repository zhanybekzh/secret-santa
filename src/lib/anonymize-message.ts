import { anthropic } from "./anthropic-client";

/**
 * Rewrites a Secret Santa giver's message to their recipient in a neutral,
 * generic tone so the recipient can't recognize the giver by writing style —
 * word choices, punctuation habits, emoji, slang, etc. Meaning and any
 * questions/facts are preserved exactly; only the voice is stripped out.
 * Falls back to the original text if no API key is configured or the
 * rewrite fails, so a message is never silently lost.
 */
export async function anonymizeMessage(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed || !anthropic) return trimmed;

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 500,
      // Haiku 5.5 runs adaptive thinking by default, which can consume the
      // whole token budget on longer/more complex messages and leave no
      // room for the rewritten text (see the same fix in ai-suggestion.ts).
      // This rewrite task doesn't need reasoning, so disable it outright.
      thinking: { type: "disabled" },
      messages: [
        {
          role: "user",
          content: `Перепиши следующее сообщение от Тайного Санты его получателю на русском языке. Сохрани ТОЧНЫЙ смысл, все вопросы и факты, но сделай тон полностью нейтральным и обезличенным — без характерных слов, пунктуации, эмодзи, сленга или оборотов речи, по которым можно узнать автора. Не добавляй ничего от себя и не убирай детали. Ответь только переписанным текстом, без пояснений и кавычек.

Сообщение: ${trimmed}`,
        },
      ],
    });

    const rewritten = message.content.find((block) => block.type === "text")?.text?.trim();
    return rewritten || trimmed;
  } catch (err) {
    console.error("Failed to anonymize chat message, sending as-is:", err);
    return trimmed;
  }
}
