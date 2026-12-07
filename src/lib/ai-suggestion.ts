import { anthropic } from "./anthropic-client";

const IDEA_COUNT = 10;

/**
 * Heuristic fallback — used when no ANTHROPIC_API_KEY is configured, or if
 * the API call fails, so a list of ideas is always shown. Combines wishlist
 * items (already concrete) with hobby-themed templates to still reach
 * roughly IDEA_COUNT suggestions without ever just echoing the input back
 * as a single line.
 */
function heuristicSuggestions(hobbies: string[], wishlist: string[]): string[] {
  const templates = (hobby: string) => [
    `Подарочный сертификат в магазин, связанный с «${hobby}»`,
    `Аксессуар или мелкое снаряжение для «${hobby}»`,
    `Книга или мастер-класс по теме «${hobby}»`,
  ];

  const ideas: string[] = [...wishlist];
  for (const hobby of hobbies) {
    ideas.push(...templates(hobby));
    if (ideas.length >= IDEA_COUNT) break;
  }
  if (ideas.length === 0) {
    ideas.push(
      "Универсальный подарочный сертификат (книжный магазин, кафе или маркетплейс)",
      "Качественный повербанк или термокружка",
      "Настольная игра для компании"
    );
  }

  return Array.from(new Set(ideas)).slice(0, IDEA_COUNT);
}

/**
 * Generates up to IDEA_COUNT concrete, varied gift ideas via Claude, grounded
 * in the recipient's hobbies AND wishlist together (not just repeating one
 * back) and fit to the group's budget. Falls back to heuristic suggestions
 * if no API key is configured or the call fails, so callers always get a
 * usable, non-empty list back.
 */
export async function suggestGiftIdeas(
  hobbies: string[],
  wishlist: string[],
  budget?: string | null
): Promise<string[]> {
  if (!anthropic) return heuristicSuggestions(hobbies, wishlist);

  const facts = [
    hobbies.length ? `Хобби: ${hobbies.join(", ")}.` : "Хобби не указаны.",
    wishlist.length ? `Прямые пожелания: ${wishlist.join(", ")}.` : "Прямых пожеланий не указано.",
    budget ? `Бюджет на подарок: ${budget}.` : "Бюджет не задан — ориентируйся на недорогие варианты.",
  ].join(" ");

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      // Haiku 5.5 runs adaptive thinking by default; for a list-formatting
      // task like this it can burn the whole token budget "thinking" and
      // leave no room for the actual text (stop_reason: max_tokens, content
      // only a thinking block) — disable it so output is reliable.
      thinking: { type: "disabled" },
      messages: [
        {
          role: "user",
          content: `Ты помогаешь придумать подарок для игры "Тайный Санта". Вот что известно о человеке, которому дарят подарок: ${facts}

Предложи ровно ${IDEA_COUNT} РАЗНЫХ конкретных идей подарка на русском языке, чтобы даритель мог выбрать то, что ему больше нравится.

Правила:
- Отталкивайся от ХОББИ в первую очередь — большинство идей должны быть явно связаны с увлечениями человека, а не просто повторять то, что он написал в пожеланиях.
- Если есть прямые пожелания — можешь включить 1-2 идеи на их основе, но не больше.
- Каждая идея — конкретный предмет или товар (с названием/типом), а не общая фраза вроде "что-то приятное".
- Все идеи должны укладываться в указанный бюджет.
- Идеи не должны повторять друг друга.
- Ответь СПИСКОМ, ровно одна идея на строку, без нумерации, маркеров, вступлений и пояснений — только сами идеи, каждая в 1 короткое предложение. Даже если хобби и пожелания не указаны — сразу начинай со списка идей, без вступительной фразы.`,
        },
      ],
    });

    const text = message.content.find((block) => block.type === "text")?.text?.trim();
    if (!text) return heuristicSuggestions(hobbies, wishlist);

    const ideas = text
      .split("\n")
      .map((line) => line.replace(/^[\s\-•*\d.)]+/, "").trim())
      // Drop any stray intro/outro line the model wrote despite instructions
      // not to (e.g. "Вот 10 идей в рамках бюджета $444:") — real ideas are
      // standalone product descriptions, never lines ending in a colon.
      .filter((line) => Boolean(line) && !line.endsWith(":"))
      .slice(0, IDEA_COUNT);

    return ideas.length > 0 ? ideas : heuristicSuggestions(hobbies, wishlist);
  } catch (err) {
    console.error("AI gift suggestions failed, falling back to heuristic:", err);
    return heuristicSuggestions(hobbies, wishlist);
  }
}
