import { ArrowUpRight } from 'lucide-react';

/**
 * Row hover effect borrowed from the home page's projects list: a soft accent wash sweeps in from the left.
 * Place inside a `group relative overflow-hidden` row and give the row's content `relative` so it sits above.
 */
export function HoverSweep({ strength = 14 }: { strength?: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      style={{ background: `linear-gradient(90deg, color-mix(in srgb, var(--rd-violet) ${strength}%, transparent), transparent 70%)` }}
    />
  );
}

/** Round arrow that fills with the accent while its row is hovered. */
export function HoverArrow() {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rd-line text-rd-muted transition-colors duration-300 group-hover:border-[var(--rd-violet)] group-hover:bg-[var(--rd-violet)] group-hover:text-white">
      <ArrowUpRight size={15} />
    </span>
  );
}

/** Class for a row title that nudges right on hover. */
export const sweepTitle = 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2';
