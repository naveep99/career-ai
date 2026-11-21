import type { DataBlock } from "@/domain/types";

/** Tables, metric grids and notes, readable at 360px. Wide tables scroll inside their own box. */
export function DataBlocks({ blocks }: { blocks: DataBlock[] }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((b, i) => (
        <DataBlockView key={i} block={b} />
      ))}
    </div>
  );
}

export function DataBlockView({ block }: { block: DataBlock }) {
  if (block.kind === "metrics") {
    return (
      <figure className="m-0 rounded-[14px] bg-surface p-3.5" aria-label={block.title ?? "Key numbers"}>
        {block.title && <figcaption className="caps mb-2 text-[11.5px] text-sub">{block.title}</figcaption>}
        <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2.5">
          {block.items.map((it) => (
            <div key={it.label} className="min-w-0">
              <dt className="text-[12.5px] leading-[1.35] text-sub">{it.label}</dt>
              <dd className="m-0 font-display text-[18px] font-bold">{it.value}</dd>
            </div>
          ))}
        </dl>
        {block.note && <p className="mt-2 mb-0 text-[12.5px] text-sub">{block.note}</p>}
      </figure>
    );
  }
  if (block.kind === "notes") {
    return (
      <figure className="m-0 rounded-[14px] bg-surface p-3.5" aria-label={block.title ?? "Notes"}>
        {block.title && <figcaption className="caps mb-1.5 text-[11.5px] text-sub">{block.title}</figcaption>}
        <ul className="m-0 flex flex-col gap-1 pl-4 text-[14px] leading-[1.45]">
          {block.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </figure>
    );
  }
  return (
    <figure className="m-0 rounded-[14px] bg-surface p-3.5" aria-label={block.title ?? "Data table"}>
      {block.title && <figcaption className="caps mb-2 text-[11.5px] text-sub">{block.title}</figcaption>}
      <div className="scrollbar-none -mx-1 overflow-x-auto px-1" tabIndex={0} role="region" aria-label={`${block.title ?? "Table"} (scrolls sideways)`}>
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              {block.columns.map((c, i) => (
                <th key={c} scope="col" className={`border-b border-line px-1.5 pb-1.5 font-medium whitespace-nowrap text-sub ${i === 0 ? "text-left" : "text-right"}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, ri) => (
              <tr key={ri} className={ri % 2 ? "bg-canvas/60" : ""}>
                {row.map((cell, ci) =>
                  ci === 0 ? (
                    <th key={ci} scope="row" className="px-1.5 py-1.5 text-left font-normal">
                      {cell}
                    </th>
                  ) : (
                    <td key={ci} className="px-1.5 py-1.5 text-right whitespace-nowrap tabular-nums">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.note && <p className="mt-2 mb-0 text-[12.5px] text-sub">{block.note}</p>}
    </figure>
  );
}
