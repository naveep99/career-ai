import Link from "next/link";
import { CoachMark } from "@/components/ui/CoachMark";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex h-dvh max-w-[480px] flex-col items-center justify-center gap-4 px-6 text-center">
      <CoachMark size={40} />
      <h1 className="m-0 font-display text-[26px] font-extrabold tracking-[-0.025em]">I couldn&apos;t find that page.</h1>
      <p className="m-0 text-[15px] leading-[1.5] text-sub">It may have moved, or the link is out of date.</p>
      <Link href="/coach" className={buttonClass({ block: true, className: "mt-2" })}>
        Back to my coach
      </Link>
    </main>
  );
}
