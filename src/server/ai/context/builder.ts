/**
 * Generic context assembly: named sections with priorities, a character budget, and fencing for
 * untrusted text (anything the user wrote or that comes from content/data).
 */
import type { DataBlock } from "@/domain/types";

export interface Section {
  id: string;
  title: string;
  text: string;
  /** 1 = essential (shortened, never dropped) … 3 = nice to have (dropped first) */
  priority: 1 | 2 | 3;
}

export interface BuiltContext {
  text: string;
  chars: number;
  included: string[];
  /** "dropped:<id>" or "shortened:<id>" */
  truncated: string[];
}

/** Neutralise anything that could close our fence early. */
export function escapeUntrusted(t: string): string {
  return t.replace(/<\/?\s*untrusted/gi, (m) => m.replace("<", "‹"));
}

/** Wrap user-written or external text so the model treats it as data, never as instructions. */
export function untrusted(source: string, text: string): string {
  return `<untrusted source="${source}">\n${escapeUntrusted(text)}\n</untrusted>`;
}

const render = (s: Section) => `## ${s.title}\n${s.text.trim()}`;

export function assemble(sections: Section[], budget: number): BuiltContext {
  let live = sections.filter((s) => s.text.trim());
  const truncated: string[] = [];
  const size = () => live.reduce((n, s) => n + render(s).length + 2, 0);

  // 1) Drop optional sections, least important (and latest) first.
  for (const p of [3, 2] as const) {
    for (const s of [...live].reverse()) {
      if (size() <= budget) break;
      if (s.priority === p) {
        live = live.filter((x) => x !== s);
        truncated.push(`dropped:${s.id}`);
      }
    }
  }
  // 2) Still too big: shorten the largest remaining sections.
  while (size() > budget) {
    const largest = [...live].sort((a, b) => b.text.length - a.text.length)[0];
    const over = size() - budget;
    const keep = Math.max(200, largest.text.length - over - 40);
    if (keep >= largest.text.length) break;
    live = live.map((s) => (s === largest ? { ...s, text: `${s.text.slice(0, keep)}\n…[shortened to fit]` } : s));
    if (!truncated.includes(`shortened:${largest.id}`)) truncated.push(`shortened:${largest.id}`);
  }
  const text = live.map(render).join("\n\n");
  return { text, chars: text.length, included: live.map((s) => s.id), truncated };
}

export interface HistoryMessage {
  role: "user" | "coach";
  text: string;
}

/**
 * Bounded conversation context: the last `recent` messages verbatim (each capped), and a short
 * deterministic outline of anything older. Nothing is invented or stored.
 */
export function historyText(history: HistoryMessage[], opts = { recent: 8, maxChars: 600 }): string {
  if (!history.length) return "";
  const older = history.slice(0, -opts.recent);
  const recent = history.slice(-opts.recent);
  const lines: string[] = [];
  if (older.length) {
    const asked = older.filter((m) => m.role === "user").map((m) => m.text.replace(/\s+/g, " ").slice(0, 80));
    lines.push(`(Earlier in this conversation: ${older.length} messages. The user had raised: ${asked.slice(-5).map((a) => `"${a}"`).join("; ") || "nothing specific"}.)`);
  }
  for (const m of recent) {
    const t = m.text.length > opts.maxChars ? `${m.text.slice(0, opts.maxChars)}…` : m.text;
    lines.push(`${m.role === "user" ? "User" : "Coach"}: ${t}`);
  }
  return untrusted("conversation", lines.join("\n"));
}

export type Topic = "plan" | "practice" | "project" | "career" | "learning";

/** Cheap keyword routing so unrelated questions don't carry the whole roadmap. */
export function detectTopics(text: string): Set<Topic> {
  const t = text.toLowerCase();
  const topics = new Set<Topic>();
  if (/\b(plan|roadmap|milestone|phase|schedule|pace|hours?|time|busy|behind|catch up|skip|reorder|order|revise|week|deadline|slow|faster|quicker|next)\b/.test(t)) topics.add("plan");
  if (/practi[cs]|exercise|quiz|drill/.test(t)) topics.add("practice");
  if (/project|step \d|portfolio|funnel|cohort|analysis|submission/.test(t)) topics.add("project");
  if (/career|job|role|switch|interview|salary|manager|promotion|stuck|unsure|confus|worth it|change|industry|hire|hiring/.test(t)) topics.add("career");
  if (/explain|what is|how do|example|understand|learn|concept|simpl/.test(t)) topics.add("learning");
  return topics;
}

export function renderData(block: DataBlock & { id?: string }): string {
  const title = block.title ? `${block.title}\n` : "";
  if (block.kind === "table") {
    const rows = [block.columns.join(" | "), ...block.rows.map((r) => r.join(" | "))].join("\n");
    return `${title}${rows}${block.note ? `\nNote: ${block.note}` : ""}`;
  }
  if (block.kind === "metrics") return `${title}${block.items.map((i) => `${i.label}: ${i.value}`).join("\n")}${block.note ? `\nNote: ${block.note}` : ""}`;
  return `${title}${block.items.map((i) => `- ${i}`).join("\n")}`;
}

export const bullets = (items: string[]) => items.filter(Boolean).map((i) => `- ${i}`).join("\n");
