import { useEffect, useState } from 'react';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import Footer from '@/components/redesign/SiteFooter';
import { Reveal, SectionLabel, SplitWords, SpotlightCard } from '@/components/redesign/motion';
import { MAKERS, STACK, type Maker } from '@/lib/makers';

const initials = (name: string) =>
  name
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

function Avatar({ maker, size }: { maker: Maker; size: number }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size };
  if (maker.image && !failed) {
    return (
      <img
        src={maker.image}
        alt={maker.name}
        onError={() => setFailed(true)}
        className="shrink-0 rounded-2xl border border-rd-line object-cover"
        style={style}
      />
    );
  }
  return (
    <div
      aria-hidden
      className="rd-mono flex shrink-0 items-center justify-center rounded-2xl border border-rd-line bg-rd-bg2 text-rd-fg"
      style={{ ...style, fontSize: size / 3.2 }}
    >
      {initials(maker.name)}
    </div>
  );
}

function Links({ maker }: { maker: Maker }) {
  if (!maker.github && !maker.linkedin) return null;
  const cls =
    'inline-flex items-center gap-1.5 rounded-full border border-rd-line px-3 py-1.5 text-[13px] text-rd-muted transition-colors hover:border-rd-fg/30 hover:text-rd-fg';
  return (
    <div className="flex flex-wrap gap-2">
      {maker.github && (
        <a href={maker.github} target="_blank" rel="noopener noreferrer" className={cls}>
          <Github size={14} /> GitHub
        </a>
      )}
      {maker.linkedin && (
        <a href={maker.linkedin} target="_blank" rel="noopener noreferrer" className={cls}>
          <Linkedin size={14} /> LinkedIn
        </a>
      )}
    </div>
  );
}

function Meta({ maker }: { maker: Maker }) {
  return (
    <div className="rd-mono flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] text-rd-faint">
      <span>{maker.active}</span>
      <span>{maker.commits}+ commits</span>
    </div>
  );
}

/** Meet: the full-width featured card. */
function LeadCard({ maker }: { maker: Maker }) {
  return (
    <SpotlightCard glow="var(--rd-red)" innerClassName="p-6 sm:p-10">
      <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
        <div className="flex flex-col gap-5">
          <Avatar maker={maker} size={176} />
          <Links maker={maker} />
        </div>
        <div className="min-w-0">
          <span
            className="rd-mono inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10.5px] text-white"
            style={{ background: 'var(--rd-red)' }}
          >
            ★ Lead builder
          </span>
          <h2 className="rd-display mt-4 text-[clamp(2rem,4.4vw,3.4rem)] font-medium leading-none text-rd-fg">{maker.name}</h2>
          <p className="mt-3 text-lg text-rd-fg/85">{maker.role}</p>
          <div className="mt-3">
            <Meta maker={maker} />
          </div>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-rd-muted">{maker.summary}</p>
          <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {maker.highlights.map(h => (
              <li key={h} className="flex gap-3 text-[14px] leading-snug text-rd-fg/90">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'var(--rd-red)' }} />
                {h}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SpotlightCard>
  );
}

/** Parth: second featured card, smaller than the lead. */
function CoLeadCard({ maker }: { maker: Maker }) {
  return (
    <SpotlightCard glow="var(--rd-orange)" innerClassName="p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
        <div className="flex flex-col gap-4">
          <Avatar maker={maker} size={112} />
        </div>
        <div className="min-w-0 flex-1">
          <span className="rd-mono inline-flex rounded-full border border-rd-line px-3 py-1 text-[10.5px] text-rd-fg">Co-founder</span>
          <h2 className="rd-display mt-3 text-[clamp(1.6rem,3vw,2.2rem)] font-medium leading-none text-rd-fg">{maker.name}</h2>
          <p className="mt-2 text-[15px] text-rd-fg/85">{maker.role}</p>
          <div className="mt-2">
            <Meta maker={maker} />
          </div>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-rd-muted">{maker.summary}</p>
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {maker.highlights.map(h => (
              <li key={h} className="flex gap-3 text-[13.5px] leading-snug text-rd-fg/90">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'var(--rd-orange)' }} />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <Links maker={maker} />
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

function ContributorCard({ maker }: { maker: Maker }) {
  return (
    <SpotlightCard className="h-full" innerClassName="p-5">
      <div className="flex items-center gap-4">
        <Avatar maker={maker} size={52} />
        <div className="min-w-0">
          <div className="text-[15px] font-semibold leading-tight text-rd-fg">{maker.name}</div>
          <div className="mt-0.5 text-[13px] leading-snug text-rd-muted">{maker.role}</div>
        </div>
      </div>
      <p className="mt-4 text-[13.5px] leading-relaxed text-rd-muted">{maker.summary}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {maker.highlights.map(h => (
          <span key={h} className="rounded-full bg-rd-bg2 px-2.5 py-1 text-[11.5px] text-rd-fg/80">
            {h}
          </span>
        ))}
      </div>
      <div className="mt-4">
        <Meta maker={maker} />
      </div>
    </SpotlightCard>
  );
}

export default function MadeByPage() {
  const lead = MAKERS.find(m => m.tier === 'lead');
  const colead = MAKERS.find(m => m.tier === 'colead');
  const contributors = MAKERS.filter(m => m.tier === 'contributor');

  useEffect(() => {
    const prev = document.title;
    document.title = 'Made By — AI Club DAU';
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="rd-root relative min-h-screen overflow-x-clip">
      <main className="relative mx-auto w-full max-w-[1200px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
        {/* Hero */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="MB">Made by</SectionLabel>
            <h1 className="rd-display mt-6 text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium text-rd-fg">
              <SplitWords lines={['The people behind', 'this website.']} delay={0.1} />
            </h1>
          </div>
          <Reveal delay={0.4} className="max-w-sm">
            <p className="text-[15px] leading-relaxed text-rd-fg/85">
              Designed, built and shipped by AI Club DAU students, from the first commit in March 2026 to today.
            </p>
            <div className="rd-mono mt-4 text-[10.5px] text-rd-muted">
              {String(MAKERS.length).padStart(2, '0')} builders · {MAKERS.reduce((s, m) => s + m.commits, 0)}+ commits
            </div>
          </Reveal>
        </div>

        {/* Lead */}
        {lead && (
          <section className="mt-16">
            <Reveal>
              <LeadCard maker={lead} />
            </Reveal>
          </section>
        )}

        {/* Co-lead */}
        {colead && (
          <section className="mt-6">
            <Reveal delay={0.1}>
              <CoLeadCard maker={colead} />
            </Reveal>
          </section>
        )}

        {/* Contributors */}
        {contributors.length > 0 && (
          <section className="mt-20">
            <SectionLabel index="02">Contributors</SectionLabel>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {contributors.map((m, i) => (
                <Reveal key={m.name} delay={i * 0.06} className="h-full">
                  <ContributorCard maker={m} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Stack */}
        <section className="mt-20">
          <SectionLabel index="03">Built with</SectionLabel>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STACK.map(s => (
              <div key={s.group}>
                <div className="rd-mono mb-3 text-[10.5px] text-rd-faint">{s.group}</div>
                <div className="flex flex-wrap gap-1.5">
                  {s.items.map(it => (
                    <span key={it} className="rounded-full border border-rd-line px-3 py-1.5 text-[13px] text-rd-fg/85">
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[24px] border border-rd-line bg-rd-bg2 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-xl font-semibold text-rd-fg">Want to help build it?</h3>
            <p className="mt-1 text-[14px] text-rd-muted">The website is built by club members. Find the code on the club's GitHub.</p>
          </div>
          <a
            href="https://github.com/ai-club-daiict"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-rd-fg px-5 py-2.5 text-sm font-medium text-rd-bg transition-transform hover:-translate-y-0.5"
          >
            AI Club on GitHub <ArrowUpRight size={15} />
          </a>
        </section>
      </main>
      <Footer short />
    </div>
  );
}
