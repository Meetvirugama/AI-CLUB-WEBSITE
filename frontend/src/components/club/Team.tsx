export type MemberRole = 
  | 'Convenor' 
  | 'Deputy Convenor' 
  | 'Core Member' 
  | 'Extended Core Member' 
  | 'Member'
  | 'Ex Convenor'
  | 'Ex Deputy Convenor'
  | 'Ex Core Member'
  | 'Alumni';

export interface Member {
  id: number;
  name: string;
  role: MemberRole;
  photo: string;
  description: string;
  github?: string;
  linkedin?: string;
  portfolio?: string | null;
  year?: string | null;
  joined_year?: string | null;
  /** JSON arrays of strings. */
  skills?: string | null;
  interests?: string | null;
  achievements?: string | null;
  exploring?: string | null;
  order_no?: number;
  created_at?: string;
  company?: string | null;
}
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useMemo, type CSSProperties, type ReactNode } from 'react';
import { getApiUrl } from '../../lib/api';
import { getMemberPlacement, type MemberPlacement } from '../../lib/memberPlacements';
import TeamWorldBox from './TeamWorldBox';
import { Search, ArrowRight, X, FolderGit2, Globe, ExternalLink, Briefcase, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

// Role badge colours — restrained palette with high-contrast dark theme glow
const roleMeta: Record<MemberRole, { label: string; classes: string }> = {
  'Convenor':             { label: 'Convenor',      classes: 'bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/30 dark:border-amber-400/40 shadow-[0_0_8px_rgba(245,158,11,0.15)]' },
  'Deputy Convenor':      { label: 'Deputy Convenor', classes: 'bg-sky-400/15 text-sky-600 dark:text-sky-300 border border-sky-400/30 dark:border-sky-400/40 shadow-[0_0_8px_rgba(56,189,248,0.15)]' },
  'Core Member':          { label: 'Core Member',   classes: 'bg-indigo-400/15 text-indigo-600 dark:text-indigo-300 border border-indigo-400/30 dark:border-indigo-400/40 shadow-[0_0_8px_rgba(99,102,241,0.15)]' },
  'Extended Core Member': { label: 'Extended Core', classes: 'bg-purple-400/15 text-purple-600 dark:text-purple-300 border border-purple-400/30 dark:border-purple-400/40 shadow-[0_0_8px_rgba(168,85,247,0.15)]' },
  'Member':               { label: 'Member',        classes: 'bg-slate-400/10 text-slate-700 dark:text-slate-200 border border-slate-300/80 dark:border-white/10' },
  'Ex Convenor':          { label: 'Ex Convenor',   classes: 'bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/30 dark:border-amber-400/40 shadow-[0_0_8px_rgba(245,158,11,0.15)]' },
  'Ex Deputy Convenor':     { label: 'Ex Deputy',     classes: 'bg-sky-400/15 text-sky-600 dark:text-sky-300 border border-sky-400/30 dark:border-sky-400/40 shadow-[0_0_8px_rgba(56,189,248,0.15)]' },
  'Ex Core Member':         { label: 'Ex Core',       classes: 'bg-indigo-400/15 text-indigo-600 dark:text-indigo-300 border border-indigo-400/30 dark:border-indigo-400/40 shadow-[0_0_8px_rgba(99,102,241,0.15)]' },
  'Alumni':                 { label: 'Alumni',        classes: 'bg-emerald-400/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/30 dark:border-emerald-400/40 shadow-[0_0_8px_rgba(16,185,129,0.15)]' },
};

const RoleBadge = ({ role }: { role: MemberRole }) => {
  const { label, classes } = roleMeta[role] || { label: role, classes: 'bg-secondary text-muted-foreground border border-border' };
  return (
    <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full mt-1 tracking-wide uppercase ${classes}`}>
      {label}
    </span>
  );
};

// GitHub SVG icon
const GitHubIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.263.82-.582 0-.288-.012-1.243-.017-2.252-3.338.726-4.042-1.61-4.042-1.61-.546-1.385-1.333-1.754-1.333-1.754-1.09-.745.083-.73.083-.73 1.204.085 1.838 1.237 1.838 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.776.42-1.305.762-1.605-2.665-.303-5.467-1.332-5.467-5.93 0-1.31.468-2.382 1.236-3.222-.124-.304-.536-1.524.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 3.003-.404c1.02.005 2.047.138 3.003.404 2.29-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.872.12 3.176.77.84 1.235 1.912 1.235 3.222 0 4.61-2.807 5.624-5.48 5.921.43.372.814 1.103.814 2.222 0 1.606-.015 2.898-.015 3.293 0 .322.216.699.825.58C20.565 21.796 24 17.298 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

// LinkedIn SVG icon
const LinkedInIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452H16.89v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a1.984 1.984 0 1 1 0-3.967 1.984 1.984 0 0 1 0 3.967zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const MEMBER_PHOTO_OVERRIDES: Record<string, string> = {
  'Anmol Ghogare': 'https://lh3.googleusercontent.com/d/1ff8W6U26StDc86Im77NNMcUd6jCLxCgx',
};

function getDriveUrls(url: string): string[] {
  if (!url) return [];
  const driveMatch = url.match(/(?:id=|\/d\/|src=)([a-zA-Z0-9_-]{25,})/);
  if (driveMatch) {
    const id = driveMatch[1];
    return [
      `https://lh3.googleusercontent.com/d/${id}`,
      `https://drive.google.com/thumbnail?id=${id}&sz=800`,
      `https://drive.google.com/uc?export=view&id=${id}`,
    ];
  }
  return [url];
}

function MemberAvatar({
  name,
  photo,
  isPlaced = false,
}: {
  name: string;
  photo: string;
  isPlaced?: boolean;
}) {
  const [urlIndex, setUrlIndex] = useState(0);
  const normalizedName = (name || '').trim().toLowerCase();
  
  const isAnmol = normalizedName.includes('anmol') || normalizedName.includes('ghogare');
  const overridePhoto = isAnmol
    ? 'https://lh3.googleusercontent.com/d/1ff8W6U26StDc86Im77NNMcUd6jCLxCgx'
    : Object.entries(MEMBER_PHOTO_OVERRIDES).find(([k]) => k.toLowerCase() === normalizedName)?.[1];
    
  const rawPhoto = overridePhoto || photo || '';
  const urls = getDriveUrls(rawPhoto);
  const currentUrl = urls[urlIndex] || '';

  const initials = name
    .split(' ')
    .map((n: string) => n[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (currentUrl && urlIndex < urls.length) {
    return (
      <div
        className={`w-[84px] h-[84px] rounded-full mx-auto mb-3 overflow-hidden shadow-md ${
          isPlaced
            ? 'ring-2 ring-card dark:ring-[#0b0e1f]'
            : 'ring-2 ring-indigo-500/20 dark:ring-indigo-400/30 ring-offset-2 ring-offset-card'
        }`}
      >
        <img
          src={currentUrl}
          alt={name}
          className={`w-full h-full object-cover ${normalizedName.includes('bhagyashree') ? 'object-center' : 'object-top'}`}
          onError={() => setUrlIndex((prev) => prev + 1)}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-[84px] h-[84px] rounded-full mx-auto mb-3 flex items-center justify-center font-bold text-lg font-sans shadow-md ${
        isPlaced
          ? 'member-badge__initials--placed ring-2 ring-card dark:ring-[#0b0e1f]'
          : 'text-indigo-600 dark:text-indigo-300 bg-gradient-to-br from-indigo-500/15 to-purple-500/20 border-2 border-indigo-400/30'
      }`}
    >
      {initials}
    </div>
  );
}

function PlacementPlate({
  placement,
  className = '',
}: {
  placement: MemberPlacement;
  className?: string;
}) {
  const vars = {
    '--accent': placement.accent,
    '--accent-2': placement.accentSecondary,
    '--accent-3': placement.accentTertiary,
  } as CSSProperties;

  return (
    <div
      style={vars}
      className={`member-badge__placement w-full rounded-[14px] p-2.5 text-left ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <div
          aria-hidden
          className="member-badge__company-mark flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[11px] font-sans text-xs font-extrabold tracking-tight text-white ring-1 ring-white/25"
        >
          {placement.monogram}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Briefcase className="h-3 w-3 flex-shrink-0" style={{ color: placement.accent }} />
            <span>Placed at</span>
          </div>
          <p className="mt-0.5 text-[14px] font-bold leading-tight tracking-tight text-foreground">
            {placement.company}
          </p>
        </div>
        <span
          aria-hidden
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-border/60 dark:border-white/10 bg-background/50 dark:bg-white/[0.04]"
        >
          <Sparkles className="h-3 w-3" style={{ color: placement.accentTertiary }} />
        </span>
      </div>
    </div>
  );
}

function placementLegacyTags(role: MemberRole, winCount: number): string[] {
  const roleTag =
    role === 'Ex Convenor' || role === 'Ex Deputy Convenor'
      ? 'Club Leadership'
      : role === 'Ex Core Member'
        ? 'Core Alumni'
        : 'AI Club Alumni';
  const tags = [roleTag, 'Industry Placed'];
  if (winCount > 0) {
    tags.push(`${winCount} Club Win${winCount === 1 ? '' : 's'}`);
  }
  return tags;
}

// 3D Flip Card sub-component
interface TeamMemberCardProps {
  member: Member;
  projects: any[];
  achievements: any[];
}

/** A JSON array of strings from the API, or [] when it's missing or malformed. */
function parseList(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function TeamMemberCard({ member, projects, achievements }: TeamMemberCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const nameLower = member.name.toLowerCase();

  // Match projects and achievements
  const matchedProjects = useMemo(() => {
    return projects.filter(p => {
      const authorMatch = p.author?.toLowerCase().includes(nameLower);
      const contribMatch = p.contributors?.toLowerCase().includes(nameLower);
      return authorMatch || contribMatch;
    });
  }, [projects, nameLower]);

  const matchedAchievements = useMemo(() => {
    return achievements.filter(a => {
      return a.student?.toLowerCase().includes(nameLower);
    });
  }, [achievements, nameLower]);

  const skills = useMemo(() => parseList(member.skills), [member.skills]);
  const interests = useMemo(() => parseList(member.interests), [member.interests]);
  const placement = useMemo(
    () => getMemberPlacement({ name: member.name, company: member.company }),
    [member.name, member.company]
  );
  const yearLine = [member.year, member.joined_year && `in the club since ${member.joined_year}`].filter(Boolean).join(' · ');
  const hasProfile = !!(member.description || member.achievements || member.exploring || skills.length || interests.length || placement);
  const hasStats = matchedProjects.length > 0 || matchedAchievements.length > 0 || hasProfile;
  const highlightProject = matchedProjects[0];

  const accent = placement?.accent ?? MEMBER_ACCENT[nameLower] ?? ROLE_ACCENT[member.role] ?? '#818cf8';
  const badgeStyle = {
    '--accent': accent,
    ...(placement
      ? {
          '--accent-2': placement.accentSecondary,
          '--accent-3': placement.accentTertiary,
        }
      : {}),
  } as CSSProperties;
  const extraSkills = Math.max(0, skills.length - 3);
  const legacyTags = useMemo(
    () => (placement && skills.length === 0 ? placementLegacyTags(member.role, matchedAchievements.length) : []),
    [placement, skills.length, member.role, matchedAchievements.length]
  );
  const openProfile = () => setIsModalOpen(true);

  return (
    <>
      <article
        role="button"
        tabIndex={0}
        aria-label={`${member.name}, ${member.role}${placement ? `, placed at ${placement.company}` : ''}: open profile`}
        onClick={openProfile}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProfile(); } }}
        className={`member-badge ${placement ? 'member-badge--placed ' : ''}group relative h-full rounded-[20px] p-px cursor-pointer outline-none transition-transform duration-300 hover:-translate-y-1.5 focus-visible:-translate-y-1.5`}
        style={badgeStyle}
      >
        <div className="member-badge__inner relative h-full flex flex-col overflow-hidden rounded-[19px] bg-card dark:bg-[#0b0e1f]">
          {/* Header band: role colour, dot grid and the club stamp */}
          <div className="member-badge__band relative h-[84px] flex-shrink-0">
            <div className="absolute inset-x-3 top-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-foreground/60 dark:text-white/60">
              <span>AI Club · DAU</span>
              <span className="inline-flex items-center gap-1.5">
                {placement && (
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      background: placement.accentTertiary,
                      boxShadow: `0 0 8px ${placement.accentTertiary}`,
                    }}
                  />
                )}
                № {String(member.id).padStart(3, '0')}
              </span>
            </div>
            <span aria-hidden className="member-badge__slot" />
          </div>

          <div className="relative -mt-[46px] flex flex-col items-center px-4 pb-4 flex-1 text-center">
            <div className="member-badge__avatar rounded-full p-[3px] mb-3">
              <MemberAvatar name={member.name} photo={member.photo || ''} isPlaced={!!placement} />
            </div>

            <h4 className="font-sans text-[1.02rem] font-bold text-foreground leading-tight">{member.name}</h4>
            <div className="mt-2"><RoleBadge role={member.role} /></div>
            {placement && <PlacementPlate placement={placement} className="mt-3.5" />}
            {yearLine && (
              <p className="mt-2 text-[10.5px] text-muted-foreground font-mono leading-snug">{yearLine}</p>
            )}

            {skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap justify-center gap-1">
                {skills.slice(0, 3).map((s) => (
                  <span key={s} className={`member-badge__chip ${placement ? 'member-badge__chip--placed' : ''}`}>{s}</span>
                ))}
                {extraSkills > 0 && <span className={`member-badge__chip opacity-70 ${placement ? 'member-badge__chip--placed' : ''}`}>+{extraSkills}</span>}
              </div>
            ) : legacyTags.length > 0 ? (
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {legacyTags.map((tag) => (
                  <span key={tag} className="member-badge__chip member-badge__chip--placed">{tag}</span>
                ))}
              </div>
            ) : null}

            {highlightProject && (
              <p className="mt-3 w-full flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                <FolderGit2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: accent }} />
                <span className="truncate"><span className="text-foreground/80 font-semibold">{highlightProject.title}</span></span>
              </p>
            )}

            <div className="mt-auto pt-4 w-full">
              <div
                className={`flex items-center justify-between pt-3 ${
                  placement
                    ? 'member-badge__footer-line--placed'
                    : 'border-t border-dashed border-border dark:border-white/10'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {placement && (
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        background: placement.accent,
                        boxShadow: `0 0 8px ${placement.accent}`,
                      }}
                    />
                  )}
                  {matchedProjects.length > 0
                    ? `${matchedProjects.length} build${matchedProjects.length === 1 ? '' : 's'}`
                    : placement ? 'Placed' : hasProfile ? 'Profile' : 'Member'}
                  {matchedAchievements.length > 0 && ` · ${matchedAchievements.length} win${matchedAchievements.length === 1 ? '' : 's'}`}
                </span>
                <div className={`flex items-center ${placement ? 'gap-1.5' : 'gap-2.5'} text-muted-foreground`}>
                  {member.github && (
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className={placement ? 'member-badge__social-btn' : 'hover:text-foreground transition-colors'}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <GitHubIcon />
                    </a>
                  )}
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className={placement ? 'member-badge__social-btn' : 'hover:text-primary transition-colors'}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <LinkedInIcon />
                    </a>
                  )}
                  {member.portfolio && (
                    <a
                      href={member.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Portfolio"
                      className={placement ? 'member-badge__social-btn' : 'hover:text-primary transition-colors'}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Globe className="w-[16px] h-[16px]" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Holographic sheen on hover */}
          <span aria-hidden className="member-badge__sheen" />
        </div>
      </article>

      {/* Projects list overlay Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-card text-card-foreground border border-border rounded-3xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col z-10"
            >
              <div className="flex items-center justify-between p-6 border-b border-border flex-shrink-0">
                <div>
                  <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{member.role}{yearLine ? ` · ${yearLine}` : ''}</span>
                  <h3 className="text-xl font-bold text-foreground mt-0.5">{member.name}</h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close profile"
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5 text-left flex-1 scrollbar-thin">
                {placement && <PlacementPlate placement={placement} />}
                {(member.github || member.linkedin || member.portfolio) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {member.github && (
                      <a
                        href={member.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary transition-colors"
                      >
                        <GitHubIcon />
                        <span>GitHub</span>
                      </a>
                    )}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary transition-colors"
                      >
                        <LinkedInIcon />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {member.portfolio && (
                      <a
                        href={member.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary transition-colors"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Portfolio</span>
                      </a>
                    )}
                  </div>
                )}
                {member.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{member.description}</p>
                )}
                <ProfileChips title="Skills" items={skills} />
                <ProfileChips title="Interested in" items={interests} />
                {member.achievements && (
                  <ProfileSection title="Achievements">
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{member.achievements}</p>
                  </ProfileSection>
                )}
                {member.exploring && (
                  <ProfileSection title="Wants to explore">
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{member.exploring}</p>
                  </ProfileSection>
                )}
                {matchedProjects.length > 0 && (hasProfile) && (
                  <h4 className="text-[10px] text-primary font-bold uppercase tracking-wider pt-1">Projects</h4>
                )}
                {matchedProjects.map((proj) => (
                  <div key={proj.id} className="p-4 bg-secondary/50 border border-border rounded-2xl relative group">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-foreground text-sm sm:text-base leading-snug">{proj.title}</h4>
                        {proj.tags && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {JSON.parse(proj.tags.replace(/'/g, '"')).map((tag: string) => (
                              <span key={tag} className="text-[9px] bg-primary/10 text-primary border border-primary/20 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2 flex-shrink-0">
                        {proj.demo_link && (
                          <a 
                            href={proj.demo_link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            aria-label="Live demo"
                            title="Live demo"
                            className="p-2 text-muted-foreground hover:text-primary bg-card border border-border rounded-xl hover:shadow transition-all"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        {proj.github_link && (
                          <a 
                            href={proj.github_link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            aria-label="Source code"
                            title="Source code"
                            className="p-2 text-muted-foreground hover:text-primary bg-card border border-border rounded-xl hover:shadow transition-all"
                          >
                            <FolderGit2 className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                      {proj.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function ProfileSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h4 className="text-[10px] text-primary font-bold uppercase tracking-wider mb-1.5">{title}</h4>
      {children}
    </div>
  );
}

function ProfileChips({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ProfileSection title={title}>
      <div className="flex flex-wrap gap-1.5">
        {items.map((s) => (
          <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-foreground border border-border">{s}</span>
        ))}
      </div>
    </ProfileSection>
  );
}

// Accent colour of each role's ID-badge card (header band, ring, glow).
const ROLE_ACCENT: Record<string, string> = {
  'Convenor': '#f59e0b',
  'Deputy Convenor': '#38bdf8',
  'Core Member': '#8b5cf6',
  'Extended Core Member': '#a855f7',
  'Member': '#6366f1',
  'Ex Convenor': '#d97706',
  'Ex Deputy Convenor': '#0ea5e9',
  'Ex Core Member': '#7c3aed',
  'Alumni': '#10b981',
};

// Members whose card uses their own colour instead of their role's (keyed by lower-case name).
const MEMBER_ACCENT: Record<string, string> = {
  'meet virugama': '#ef4444',
  'parth agrawal': '#ef4444',
};

// Role display order — Convenor first, Alumni last
const ROLE_ORDER: Record<string, number> = {
  'Convenor':             1,
  'Deputy Convenor':      2,
  'Core Member':          3,
  'Extended Core Member': 4,
  'Member':               5,
  'Ex Convenor':          6,
  'Ex Deputy Convenor':     7,
  'Ex Core Member':         8,
  'Alumni':                 9,
};
import TeamGlobe from './TeamGlobe';

export default function Team({ isHomepage = false }: { isHomepage?: boolean }) {
  const [memberList, setMemberList] = useState<Member[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'globe' | 'grid'>('globe');
  const [selectedGlobeMember, setSelectedGlobeMember] = useState<Member | null>(null);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        // Fetch Members
        const memRes = await fetch(getApiUrl('/api/members'));
        if (memRes.ok) {
          const data = await memRes.json();
          const sorted = [...data].sort((a, b) => {
            const orderA = a.order_no || 0;
            const orderB = b.order_no || 0;
            if (orderA !== orderB) {
              if (orderA === 0) return 1;
              if (orderB === 0) return -1;
              return orderA - orderB;
            }
            const roleA = ROLE_ORDER[a.role] ?? 99;
            const roleB = ROLE_ORDER[b.role] ?? 99;
            if (roleA !== roleB) return roleA - roleB;
            return a.name.localeCompare(b.name);
          });
          setMemberList(sorted);
        }

        // Fetch Projects
        const projRes = await fetch(getApiUrl('/api/projects'));
        if (projRes.ok) {
          const projData = await projRes.json();
          setProjects(projData || []);
        }

        // Fetch Achievements
        const achRes = await fetch(getApiUrl('/api/achievements'));
        if (achRes.ok) {
          const achData = await achRes.json();
          setAchievements(achData || []);
        }
      } catch (err) {
        console.error("Failed to load team section details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  const filteredMembers = memberList.filter((m) => {
    if (isHomepage) return true;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const company = getMemberPlacement(m)?.company.toLowerCase() ?? '';
      const matchesSearch = m.name.toLowerCase().includes(q) ||
                            m.role.toLowerCase().includes(q) ||
                            company.includes(q) ||
                            (m.description && m.description.toLowerCase().includes(q)) ||
                            parseList(m.skills).some((s) => s.toLowerCase().includes(q));
      if (!matchesSearch) return false;
    }

    if (roleFilter === 'convenor') {
      return m.role === 'Convenor' || m.role === 'Deputy Convenor';
    } else if (roleFilter === 'core') {
      return m.role === 'Core Member' || m.role === 'Extended Core Member';
    } else if (roleFilter === 'member') {
      return m.role === 'Member';
    } else if (roleFilter === 'alumni') {
      return m.role === 'Alumni' || m.role === 'Ex Convenor' || m.role === 'Ex Deputy Convenor' || m.role === 'Ex Core Member';
    }

    return true;
  });

  // Render ALL team members on the homepage itself (no slicing to 6)
  const displayMembers = filteredMembers;

  return (
    <section
      id="team"
      className={`bg-background ${isHomepage ? 'border-t border-border' : 'flex-1 w-full flex flex-col min-h-0'}`}
    >
      <div className={isHomepage ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-50" : "w-full flex-1 flex flex-col min-h-0 px-4 sm:px-8 lg:px-12 pt-3 pb-3 max-w-[100vw] relative z-50"}>
        {isHomepage ? (
          <div className="mb-8">
            <h2 className="font-serif text-3xl sm:text-5xl mb-2 font-bold tracking-tight text-foreground">
              The team
            </h2>
            <p className="font-sans text-muted-foreground text-base">
              Students who keep the Wednesday sessions running.
            </p>
          </div>
        ) : (
          <div className="relative z-50 bg-background/80 dark:bg-slate-950/60 backdrop-blur-md rounded-2xl p-4 mb-3 border border-border/40 dark:border-white/5 shadow-sm">
            <p className="font-sans text-muted-foreground text-xs sm:text-sm mb-3.5">
              Students who keep the Wednesday sessions running.
            </p>

            {/* Search + Filters for full page */}
            <div className="flex gap-4 flex-wrap items-center">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by name or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-secondary/50 dark:bg-slate-900/70 border border-border/80 dark:border-slate-700/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all font-medium text-foreground placeholder:text-muted-foreground shadow-inner"
                />
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'convenor', label: 'Leadership' },
                  { id: 'core', label: 'Core' },
                  { id: 'member', label: 'Members' },
                  { id: 'alumni', label: 'Alumni' },
                ].map((pill) => (
                  <button
                    key={pill.id}
                    onClick={() => setRoleFilter(pill.id)}
                    className={`px-3.5 py-1.5 rounded-xl border text-[10px] uppercase tracking-wider font-bold transition-all duration-200 ${
                      roleFilter === pill.id 
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white border-indigo-400/50 shadow-[0_0_16px_rgba(99,102,241,0.4)]' 
                        : 'bg-secondary/40 dark:bg-slate-900/50 text-muted-foreground border-border/70 dark:border-slate-800 hover:bg-secondary/80 dark:hover:bg-slate-800 hover:text-foreground hover:border-slate-700'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
              {/* View Mode Toggle */}
              <div className="flex bg-secondary/70 dark:bg-slate-900/80 p-1 rounded-xl w-fit ml-auto border border-border/80 dark:border-slate-700/60">
                <button 
                  onClick={() => setViewMode('globe')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'globe' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Globe
                </button>
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'grid' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Grid
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center py-12 flex-1 justify-center">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-3"></div>
            <span className="text-sm font-semibold text-muted-foreground">Loading team...</span>
          </div>
        ) : displayMembers.length === 0 ? (
          <p className="font-sans text-sm text-muted-foreground py-10 flex-1 flex items-center justify-center">No members found.</p>
        ) : viewMode === 'globe' ? (
          <div className="team-globe-scroll">
            <TeamWorldBox
              members={displayMembers}
              onSelectMember={(member) => {
                setSelectedGlobeMember(member);
              }}
              isHomepage={isHomepage}
            />
            <p className="team-globe-hint">
              Drag to rotate · click a member for details · Esc to close
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto w-full mt-2 rounded-2xl border border-border/80 dark:border-white/10 bg-secondary/30 dark:bg-slate-950/50">
            <div className="grid gap-4 sm:gap-5 p-3 sm:p-5 grid-cols-1 min-[440px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
              {displayMembers.map((m) => (
                <TeamMemberCard 
                  key={m.id} 
                  member={m} 
                  projects={projects} 
                  achievements={achievements} 
                />
              ))}
            </div>
          </div>
        )}

        {/* Modal for Globe selected member */}
        <AnimatePresence>
          {selectedGlobeMember && (() => {
            const globePlacement = getMemberPlacement(selectedGlobeMember);
            return (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => setSelectedGlobeMember(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-card text-card-foreground border border-border rounded-3xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col z-10 p-6"
              >
                <div className="flex justify-end">
                  <button onClick={() => setSelectedGlobeMember(null)} aria-label="Close member details" className="text-muted-foreground hover:text-foreground p-1">
                    <X size={20} />
                  </button>
                </div>
                <div className="flex flex-col items-center mt-2">
                  <MemberAvatar name={selectedGlobeMember.name} photo={selectedGlobeMember.photo || ''} isPlaced={!!globePlacement} />
                  <h4 className="font-bold text-lg text-foreground mt-3 text-center">{selectedGlobeMember.name}</h4>
                  <RoleBadge role={selectedGlobeMember.role} />
                  {globePlacement && <PlacementPlate placement={globePlacement} className="mt-4" />}
                  
                  {selectedGlobeMember.description && (
                    <p className="text-sm text-muted-foreground text-center mt-4 leading-relaxed">
                      {selectedGlobeMember.description}
                    </p>
                  )}
                  
                  <div className="flex gap-3 justify-center mt-6">
                    {selectedGlobeMember.github && (
                      <a href={selectedGlobeMember.github} target="_blank" rel="noopener noreferrer" className="p-2.5 bg-secondary hover:bg-secondary/80 rounded-full text-foreground transition-colors">
                        <GitHubIcon />
                      </a>
                    )}
                    {selectedGlobeMember.linkedin && (
                      <a href={selectedGlobeMember.linkedin} target="_blank" rel="noopener noreferrer" className="p-2.5 bg-secondary hover:bg-secondary/80 text-foreground hover:text-primary rounded-full transition-colors">
                        <LinkedInIcon />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
            );
          })()}
        </AnimatePresence>

        {/* CTA */}
        {isHomepage && (
          <div className="mt-10">
            <Link
              to="/team"
              className="inline-flex items-center gap-1.5 font-mono text-sm text-primary hover:text-primary/80 transition-colors group"
            >
              <span className="group-hover:underline">Meet the full team</span>
              <ArrowRight size={13} className="transform group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
