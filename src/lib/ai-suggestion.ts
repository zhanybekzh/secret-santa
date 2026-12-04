/**
 * Lightweight heuristic "AI suggestion" — no external LLM call configured yet.
 * Swap this for a real API call (e.g. Anthropic/OpenAI) once you have a key;
 * the call site in reveal/page.tsx only needs a string back.
 */
export function suggestGiftIdea(hobbies: string[], wishlist: string[]): string {
  if (wishlist.length > 0) {
    return `В списке пожеланий уже есть хорошие варианты — например «${wishlist[0]}». Если хочется добавить что-то своё, посмотри в сторону тем: ${hobbies.slice(0, 3).join(", ") || "что-то универсальное, например книга или сертификат"}.`;
  }
  if (hobbies.length > 0) {
    return `Пожеланий нет, но есть хобби: ${hobbies.join(", ")}. Попробуй подарок, связанный с одним из них — на универсальный бюджет обычно заходят аксессуары, книги по теме или небольшой сертификат.`;
  }
  return "Участник пока не заполнил анкету. Загляните сюда ещё раз позже — идея появится, как только будут хобби или пожелания.";
}
