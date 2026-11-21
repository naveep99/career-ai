/** Lower-case for use mid-sentence, keeping acronyms ("SQL foundations" → "SQL foundations", "Product metrics" → "product metrics"). */
export function lowerMid(s: string): string {
  return s
    .split(" ")
    .map((w) => (/^[A-Z0-9]{2,}/.test(w) || /^[A-Z]\/[A-Z]/.test(w) ? w : w.toLowerCase()))
    .join(" ");
}
