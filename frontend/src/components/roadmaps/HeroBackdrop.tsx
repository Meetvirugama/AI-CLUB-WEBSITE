import GradientASCII, { type GradientASCIIShape } from '@/components/reactbits/GradientASCII';
import { useTheme } from '@/components/redesign/theme';

/** Animated blue/violet character field behind the roadmap page heroes, washed back so text stays readable. */
export default function HeroBackdrop({ shape = 'rise', height = 620 }: { shape?: GradientASCIIShape; height?: number }) {
  const { theme } = useTheme();
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 opacity-80"
        style={{ height, WebkitMaskImage: 'linear-gradient(to bottom, #000 25%, transparent)', maskImage: 'linear-gradient(to bottom, #000 25%, transparent)' }}
      >
        <GradientASCII
          key={theme}
          colors={theme === 'dark' ? ['#09090b', '#3d6bff', '#9a6bff', '#5b4bd6'] : ['#f7f6f2', '#8fa8ff', '#c2adff', '#a99cf0']}
          shape={shape}
          cellSize={15}
          lightMode={theme === 'light'}
          clickEffect="wave"
          gradientOpacity={0.75}
          glyphOpacity={0.8}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0"
        style={{
          height,
          background:
            'linear-gradient(100deg, hsl(var(--rd-bg) / 0.9) 0%, hsl(var(--rd-bg) / 0.5) 55%, hsl(var(--rd-bg) / 0.75) 100%), linear-gradient(to bottom, transparent 60%, hsl(var(--rd-bg)))',
        }}
      />
    </>
  );
}
