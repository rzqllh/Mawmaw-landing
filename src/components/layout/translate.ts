import messages from "./english.json";

const entries = new Map<string, string>(Object.entries(messages));
const months = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(" ");
const names = "January February March April May June July August September October November December".split(" ");

// Only exact authored copy and known display formats have translations.
export function english(text: string): string {
  if (!text) return text;
  const match = entries.get(text.trim());
  if (match) return text.replace(text.trim(), () => match);
  for (const separator of [" | ", " · "]) {
    if (text.includes(separator)) return text.split(separator).map(english).join(separator);
  }
  const date = /^(\d{1,2}) (\w+) (\d{4})$/.exec(text);
  if (date && months.includes(date[2])) return date[1] + " " + names[months.indexOf(date[2])] + " " + date[3];
  if (text.endsWith(" custom") && entries.has(text.slice(0,-7))) return "Custom " + english(text.slice(0,-7)).toLowerCase();
  return text;
}
