import { initialOf } from "@/features/onboarding/profile";
import { CareerNavIcon } from "@/components/icons";

/** User avatar: initial when we know a name, a person icon otherwise. */
export function Avatar({ name, size = 34 }: { name: string; size?: number }) {
  const initial = initialOf(name);
  return (
    <span
      aria-hidden="true"
      className="flex flex-none items-center justify-center rounded-full bg-clay-tint text-[14px] font-bold text-clay-deep"
      style={{ width: size, height: size }}
    >
      {initial || <CareerNavIcon size={size * 0.55} />}
    </span>
  );
}
