import type { MilestoneContent } from "@/domain/types";

type Kind = NonNullable<MilestoneContent["concepts"][number]["illustration"]>;

/** Small, labelled diagrams for concepts (decorative shapes, real text). */
export function Illustration({ kind }: { kind: Kind }) {
  if (kind === "funnel") {
    const steps: [string, number][] = [
      ["App opened", 100],
      ["Restaurant viewed", 71],
      ["Added to cart", 46],
      ["Checkout started", 17],
      ["Order completed", 14],
    ];
    return (
      <figure className="m-0 flex flex-col gap-1.5" aria-label="Example funnel: share of users reaching each step">
        {steps.map(([label, pct]) => (
          <div key={label} className="flex items-center gap-2 text-[12.5px]">
            <span className="w-[118px] flex-none text-sub">{label}</span>
            <span className="h-3 flex-1 rounded-[3px] bg-line">
              <span className="block h-full rounded-[3px] bg-navy" style={{ width: `${pct}%` }} />
            </span>
            <span className="w-9 flex-none text-right font-medium">{pct}%</span>
          </div>
        ))}
        <figcaption className="mt-1 text-[12px] text-sub">Example: the biggest drop is cart → checkout.</figcaption>
      </figure>
    );
  }
  if (kind === "cohort") {
    const rows: [string, number[]][] = [
      ["Jan", [100, 38, 30, 28]],
      ["Feb", [100, 41, 33, 30]],
      ["Mar", [100, 45, 37, 35]],
    ];
    return (
      <figure className="m-0" aria-label="Example retention cohort table">
        <table className="w-full border-collapse text-center text-[12.5px]">
          <thead>
            <tr className="text-sub">
              <th className="py-1 text-left font-medium">Signed up</th>
              {["Wk 1", "Wk 2", "Wk 3", "Wk 4"].map((w) => (
                <th key={w} className="py-1 font-medium">
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([m, vals]) => (
              <tr key={m}>
                <td className="py-1 text-left text-sub">{m}</td>
                {vals.map((v, i) => (
                  <td key={i} className="p-0.5">
                    <span className="block rounded-md py-1" style={{ background: `rgba(38,60,80,${0.12 + (v / 100) * 0.55})`, color: v > 60 ? "#fff" : "#202B36" }}>
                      {v}%
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption className="mt-1.5 text-[12px] text-sub">Example: newer cohorts keep more users by week 4.</figcaption>
      </figure>
    );
  }
  if (kind === "metricTree") {
    return (
      <figure className="m-0 flex flex-col items-center gap-2 text-[12.5px]" aria-label="Example metric tree">
        <span className="rounded-full bg-navy px-3 py-1.5 font-semibold text-white">North Star: weekly orders delivered on time</span>
        <span aria-hidden="true" className="h-3 w-0.5 bg-line-strong" />
        <div className="grid w-full grid-cols-3 gap-1.5">
          {["New user activation", "Repeat order rate", "On-time delivery rate"].map((t) => (
            <span key={t} className="rounded-xl border border-line-strong bg-surface px-2 py-1.5 text-center">
              {t}
            </span>
          ))}
        </div>
        <figcaption className="text-[12px] text-sub">Input metrics drive the North Star.</figcaption>
      </figure>
    );
  }
  // join
  return (
    <figure className="m-0 flex items-center gap-2 text-[12.5px]" aria-label="Example join of orders to users on user_id">
      <span className="flex-1 rounded-xl border border-line-strong bg-surface p-2">
        <strong className="block font-semibold">orders</strong>
        <span className="text-sub">order_id · user_id · amount</span>
      </span>
      <span className="flex-none text-sub">user_id</span>
      <span className="flex-1 rounded-xl border border-line-strong bg-surface p-2">
        <strong className="block font-semibold">users</strong>
        <span className="text-sub">user_id · city · signup</span>
      </span>
    </figure>
  );
}
