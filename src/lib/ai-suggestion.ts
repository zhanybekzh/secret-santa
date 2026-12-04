import Anthropic from "@anthropic-ai/sdk";

const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }) : null;

/**
 * Heuristic fallback — used when no ANTHROPIC_API_KEY is configured, or if
 * the API call fails, so a gift idea is always shown.
 */
function heuristicSuggestion(hobbies: string[], wishlist: string[]): string {
  if (wishlist.length > 0) {
    return `В списке пожеланий уже есть хорошие варианты — например «${wishlist[0]}». Если хочется добавить что-то своё, посмотри в сторону тем: ${hobbies.slice(0, 3).join(", ") || "что-то универсальное, например книга или сертификат"}.`;
  }
  if (hobbies.length > 0) {
    return `Пожеланий нет, но есть хобби: ${hobbies.join(", ")}. Попробуй подарок, связанный с одним из них — на универсальный бюджет обычно заходят аксессуары, книги по теме или небольшой сертификат.`;
  }
  return "Участник пока не заполнил анкету. Загляните сюда ещё раз позже — идея появится, как только будут хобби или пожелания.";
}

/**
 * Generates a short, concrete gift idea via Claude, grounded in the
 * recipient's hobbies/wishlist and the group's budget. Falls back to a
 * heuristic suggestion if no API key is configured or the call fails, so
 * callers always get a usable string back.
 */
export async function suggestGiftIdea(
  hobbies: string[],
  wishlist: string[],
  budget?: string | null
): Promise<string> {
  if (!anthropic) return heuristicSuggestion(hobbies, wishlist);

  const facts = [
    hobbies.length ? `Хобби: ${hobbies.join(", ")}.` : "Хобби не указаны.",
    wishlist.length ? `Пожелания: ${wishlist.join(", ")}.` : "Пожеланий не указано.",
    budget ? `Бюджет: ${budget}.` : "Бюджет не задан.",
  ].join(" ");

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: `Ты помогаешь придумать подарок для игры "Тайный Санта". Вот что известно о человеке, которому дарят подарок: ${facts}\n\nПредложи ОДНУ конкретную идею подарка (не список) в 1-2 предложениях на русском языке. Будь конкретным (с названием товара или типа, а не общими словами вроде "что-то приятное"). Уложись в бюджет, если он задан. Ответь только текстом идеи, без вступлений вроде "Вот идея:".`,
        },
      ],
    });

    const text = message.content.find((block) => block.type === "text")?.text?.trim();
    return text || heuristicSuggestion(hobbies, wishlist);
  } catch (err) {
    console.error("AI gift suggestion failed, falling back to heuristic:", err);
    return heuristicSuggestion(hobbies, wishlist);
  }
}
