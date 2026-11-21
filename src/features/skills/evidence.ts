import type { EvidenceRef, Skill } from "@/domain/types";
import { skillId } from "@/features/onboarding/profile";

/**
 * Record practice evidence against skills. Reported/developing skills become "practiced";
 * practiced and demonstrated skills keep their status (never downgraded, never promoted to
 * demonstrated — that requires reviewed work). Unknown skills are added as practiced.
 */
export function recordPractice(skills: Skill[], names: string[], ref: EvidenceRef): Skill[] {
  const out = [...skills];
  for (const name of names) {
    const id = skillId(name);
    const i = out.findIndex((k) => k.id === id);
    if (i < 0) {
      out.push({ id, name, status: "practiced", note: `Practised · ${ref.label}`, evidence: [ref] });
      continue;
    }
    const k = out[i];
    const promote = k.status === "reported" || k.status === "developing";
    out[i] = {
      ...k,
      status: promote ? "practiced" : k.status,
      note: promote ? `Practised · ${ref.label}` : k.note,
      evidence: [...k.evidence.filter((e) => !(e.kind === ref.kind && e.refId === ref.refId)), ref],
    };
  }
  return out;
}
