import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, Screen, ScrollBody } from "@/components/ui/Screen";

/**
 * Phase 1 scaffold for a screen that is built in a later phase.
 * Shows the real header/back behaviour and the screen's prototype exits as working links,
 * so routing and navigation can be validated before the screen itself exists.
 */
export function StubScreen({
  prototypeRef,
  title,
  phase,
  header,
  exits,
}: {
  /** e.g. "05 Career paths" */
  prototypeRef: string;
  title: string;
  phase: number;
  header?: { title?: string; backHref: string; backLabel?: string; close?: boolean };
  exits: { href: string; label: string }[];
}) {
  return (
    <Screen label={title}>
      {header && <PageHeader {...header} />}
      <ScrollBody className="px-6 pt-4 pb-8">
        <h1 className="m-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">{title}</h1>
        <p className="mt-3 mb-6 rounded-2xl border border-dashed border-line-dashed p-4 text-[14px] leading-[1.5] text-sub">
          Prototype screen {prototypeRef}. Built in Phase {phase}.
        </p>
        <Exits exits={exits} />
      </ScrollBody>
    </Screen>
  );
}

function Exits({ exits }: { exits: { href: string; label: string }[] }): ReactNode {
  if (!exits.length) return null;
  return (
    <nav aria-label="Connected screens">
      <h2 className="caps m-0 mb-2 text-sub">Goes to</h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {exits.map((e) => (
          <li key={e.href + e.label}>
            <Link href={e.href} className="flex min-h-12 items-center rounded-2xl bg-surface px-4 text-[15px] font-medium text-navy no-underline hover:text-navy">
              {e.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
