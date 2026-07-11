/**
 * Prepares visible UI text for the Web Speech API — strips decorative emojis
 * so screen readers and TTS only hear plain-language labels.
 */
export function speechText(text: string): string {
  return text
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\uFE0F/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
