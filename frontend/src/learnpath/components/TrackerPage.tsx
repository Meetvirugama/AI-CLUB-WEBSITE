import { useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { COURSES, COURSE_ORDER } from "../data";
import { Progress, Notes } from "../lib/types";
import { taskKey, loadProgress, saveProgress, loadNotes, saveNotes } from "../lib/storage";
import { getCourseStats, getGlobalStats } from "../lib/stats";
import { useTheme } from "../hooks/useTheme";
import { useProgressSync } from "../hooks/useProgressSync";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import { loadActivity, recordActivityToday, ActivityLog } from "../lib/activity";
import { loadLastActive, saveLastActive, LastActive } from "../lib/lastActive";
import { loadFlags, toggleFlag as toggleFlagStorage, Flags } from "../lib/flags";
import { loadStartDate } from "../lib/pace";
import CourseTab from "./CourseTab";
import StatsBar from "./StatsBar";
import SearchBar from "./SearchBar";
import PhaseSection from "./PhaseSection";
import CourseResources from "./CourseResources";
import NoteModal from "./NoteModal";
import TaskGuideModal, { GuideTarget } from "./TaskGuideModal";
import FloatingActions from "./FloatingActions";
import ThemeToggle from "./ThemeToggle";
import DataMenu from "./DataMenu";
import ActivityHeatmap from "./ActivityHeatmap";
import ContinueBanner from "./ContinueBanner";
import ShortcutsHelp from "./ShortcutsHelp";
import ShareProgress from "./ShareProgress";
import PaceTracker from "./PaceTracker";
import CommandPalette from "./CommandPalette";
import { IconSearch, IconStar, IconPrinter } from "../lib/icons";
import { downloadExportBundle } from "../lib/exportImport";
import "../learnpath.css";

/** Height of the AI Club site header, which is fixed above the tracker. */
const SITE_HEADER = 48;

export default function TrackerPage({
  initialCourse = "genai-core",
  onCourseChange,
}: {
  /** Course id from COURSE_ORDER to open first. */
  initialCourse?: string;
  /** Called when the visitor switches course, so the page URL can follow. */
  onCourseChange?: (id: string) => void;
}) {
  const [activeCourse, setActiveCourse] = useState(COURSES[initialCourse] ? initialCourse : "genai-core");
  useEffect(() => {
    if (COURSES[initialCourse]) setActiveCourse(initialCourse);
  }, [initialCourse]);
  const [progress, setProgress] = useState<Progress>({});
  const [notes, setNotes] = useState<Notes>({});
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [collapsedPhases, setCollapsedPhases] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [noteModal, setNoteModal] = useState<{ dayId: string; dayTitle: string } | null>(null);
  const [guideTarget, setGuideTarget] = useState<GuideTarget | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [activity, setActivity] = useState<ActivityLog>({});
  const [lastActive, setLastActiveState] = useState<LastActive | null>(null);
  const [continueDismissed, setContinueDismissed] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [flags, setFlags] = useState<Flags>({});
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [startDate, setStartDate] = useState<string | null>(null);
  useEffect(() => { setStartDate(loadStartDate(activeCourse)); }, [activeCourse]);
  const [showPalette, setShowPalette] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const { theme, toggle: toggleTheme } = useTheme();
  const { synced } = useProgressSync(progress, setProgress, hydrated);

  useEffect(() => {
    setProgress(loadProgress());
    setNotes(loadNotes());
    setActivity(loadActivity());
    setLastActiveState(loadLastActive());
    setFlags(loadFlags());
    setHydrated(true);
  }, []);

  useKeyboardShortcuts({
    onFocusSearch: () => searchRef.current?.focus(),
    onToggleTheme: toggleTheme,
    onToggleHelp: () => setShowShortcuts((s) => !s),
    onOpenPalette: () => setShowPalette((s) => !s),
    onEscape: () => {
      setShowShortcuts(false);
      setShowPalette(false);
      if (document.activeElement === searchRef.current) searchRef.current?.blur();
    },
  });

  const handleToggleTask = useCallback(
    (dayId: string, taskId: string) => {
      setProgress((prev) => {
        const key = taskKey(dayId, taskId);
        const willBeDone = !prev[key];
        const next = { ...prev, [key]: willBeDone };
        saveProgress(next);
        if (willBeDone) setActivity(recordActivityToday());
        return next;
      });

      const course = COURSES[activeCourse];
      const day = course.phases.flatMap((p) => p.days).find((d) => d.id === dayId);
      if (day) {
        const entry: LastActive = { courseId: activeCourse, dayId, dayTitle: day.title, ts: Date.now() };
        saveLastActive(entry);
        setLastActiveState(entry);
        setContinueDismissed(false);
      }
    },
    [activeCourse]
  );

  const handleSaveNote = useCallback((dayId: string, note: string) => {
    setNotes((prev) => {
      const next = { ...prev, [dayId]: note };
      saveNotes(next);
      return next;
    });
  }, []);

  const handleOpenGuide = useCallback(
    (
      dayId: string,
      dayNumber: number,
      dayTitle: string,
      topics: string[],
      taskId: string,
      taskLabel: string,
      taskDescription: string
    ) => {
      setGuideTarget({
        courseId: activeCourse,
        courseLabel: COURSES[activeCourse].label,
        dayId,
        dayNumber,
        dayTitle,
        topics,
        taskId,
        taskLabel,
        taskDescription,
      });
    },
    [activeCourse]
  );

  const handleToggleDay = useCallback((dayId: string) => {
    setExpandedDays((prev) => ({ ...prev, [dayId]: !prev[dayId] }));
  }, []);

  const handleTogglePhase = useCallback((phaseId: string) => {
    setCollapsedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  }, []);

  const handleSwitchCourse = useCallback(
    (id: string) => {
      setActiveCourse(id);
      setSearch("");
      setExpandedDays({});
      onCourseChange?.(id);
    },
    [onCourseChange]
  );

  const handleJumpTo = useCallback((courseId: string, dayId: string) => {
    setActiveCourse(courseId);
    onCourseChange?.(courseId);
    setSearch("");
    setCollapsedPhases({});
    setExpandedDays((prev) => ({ ...prev, [dayId]: true }));
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.getElementById(`day-${dayId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    });
  }, [onCourseChange]);

  const handleImport = useCallback((importedProgress: Progress, importedNotes: Notes) => {
    setProgress(importedProgress);
    saveProgress(importedProgress);
    setNotes(importedNotes);
    saveNotes(importedNotes);
    setActivity(loadActivity());
  }, []);

  const handleToggleFlag = useCallback((dayId: string) => {
    setFlags(toggleFlagStorage(dayId));
  }, []);

  const handlePrintCourse = useCallback(() => {
    const course = COURSES[activeCourse];
    setCollapsedPhases((prev) => {
      const next = { ...prev };
      course.phases.forEach((p) => delete next[p.id]);
      return next;
    });
    setExpandedDays((prev) => {
      const next = { ...prev };
      course.phases.forEach((p) => p.days.forEach((d) => (next[d.id] = true)));
      return next;
    });
    setTimeout(() => window.print(), 200);
  }, [activeCourse]);

  const course = COURSES[activeCourse];
  const isCore = activeCourse.endsWith("-core");
  const pairedCourse = isCore ? activeCourse.replace(/-core$/, "") : `${activeCourse}-core`;
  const stats = getCourseStats(course, progress);
  const globalStats = getGlobalStats(COURSES, progress);
  const statsByCourse: Record<string, ReturnType<typeof getCourseStats>> = {};
  COURSE_ORDER.forEach((id) => (statsByCourse[id] = getCourseStats(COURSES[id], progress)));

  const fl = search.trim().toLowerCase();
  const filteredPhases =
    fl || flaggedOnly
      ? course.phases
          .map((ph) => ({
            ...ph,
            days: ph.days.filter((d) => {
              const matchesSearch = !fl || d.title.toLowerCase().includes(fl) || d.topics.some((t) => t.toLowerCase().includes(fl));
              const matchesFlag = !flaggedOnly || flags[d.id];
              return matchesSearch && matchesFlag;
            }),
          }))
          .filter((ph) => ph.days.length > 0)
      : course.phases;

  const globalPct = globalStats.totalDays ? Math.round((globalStats.doneDays / globalStats.totalDays) * 100) : 0;

  const showContinue = !continueDismissed && lastActive && (lastActive.courseId !== activeCourse || !expandedDays[lastActive.dayId]);

  if (!hydrated) {
    return (
      <div className="learnpath" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-faint)", fontSize: 13 }}>
        Loading…
      </div>
    );
  }

  return (
    <div className="learnpath" style={{ paddingTop: SITE_HEADER }}>
      <header className="learnpath-header" style={{ position: "sticky", top: SITE_HEADER, zIndex: 30, background: "var(--paper)", borderBottom: "1px solid var(--rule)" }}>
        <div style={{ height: 2, background: "var(--rule)", overflow: "hidden" }}>
          <motion.div
            initial={false}
            animate={{ width: `${globalPct}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ height: "100%", background: course.color }}
          />
        </div>

        <div style={{ maxWidth: 860, margin: "0 auto", padding: "13px 20px 12px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.1em", color: "var(--ink-faint)", textTransform: "uppercase", marginBottom: 3 }}>
              A self-directed field guide
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 600, color: "var(--ink)", letterSpacing: "-0.01em" }}>
                LearnPath
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-faint)" }}>A2Z</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div className="tabular" style={{ fontSize: 11.5, color: "var(--ink-faint)", fontFamily: "var(--font-mono)" }}>
              {globalStats.doneDays}/{globalStats.totalDays} days · {globalPct}%
            </div>
            <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                onClick={handlePrintCourse}
                title="Print this course as a checklist"
                aria-label="Print"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 30,
                  height: 30,
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--rule)",
                  background: "var(--paper-raised)",
                  color: "var(--ink-soft)",
                }}
              >
                <IconPrinter size={14} />
              </button>
              <ShareProgress courses={COURSES} courseOrder={COURSE_ORDER} statsByCourse={statsByCourse} activity={activity} />
              <DataMenu progress={progress} notes={notes} onImport={handleImport} />
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
          </div>
        </div>

        <div className="learnpath-tabs" style={{ maxWidth: 860, margin: "0 auto", padding: "0 20px", display: "flex", gap: 6, overflowX: "auto" }}>
          {COURSE_ORDER.map((id) => (
            <CourseTab key={id} course={COURSES[id]} stats={statsByCourse[id]} active={activeCourse === id} onClick={() => handleSwitchCourse(id)} />
          ))}
        </div>
      </header>

      <main style={{ maxWidth: 860, margin: "0 auto", padding: "22px 20px 60px" }}>
        {showContinue && lastActive && (
          <div className="no-print">
            <ContinueBanner
              entry={lastActive}
              color={course.color}
              onJump={() => handleJumpTo(lastActive.courseId, lastActive.dayId)}
              onDismiss={() => setContinueDismissed(true)}
            />
          </div>
        )}

        {COURSES[pairedCourse] && (
          <section style={{ marginBottom: 16, padding: 14, border: "1px solid var(--rule)", borderRadius: "var(--radius)", color: "var(--ink-soft)", fontSize: 13, lineHeight: 1.6 }}>
            <strong style={{ color: "var(--ink)" }}>{isCore ? "Start here: 8-week core" : `Full depth: original ${course.totalDays}-day curriculum`}</strong>
            <p style={{ margin: "6px 0" }}>{isCore
              ? "Build a strong foundation and one capstone. To cover every original learning objective, continue into Full Depth. Open Resources & reference → Coverage for the complete original-day mapping."
              : "Complete these original labs for the full learning scope. If you finished the core, adapt its capstone to these exercises; revisit overlapping topics only as needed to meet the original acceptance checks."}</p>
            <button className="no-print" onClick={() => handleSwitchCourse(pairedCourse)} style={{ color: course.color, border: "1px solid var(--rule)", borderRadius: "var(--radius)", background: "var(--paper-raised)", padding: "6px 10px", fontFamily: "inherit" }}>
              {isCore ? `Explore all ${COURSES[pairedCourse].totalDays} full-depth days` : "Return to the core"}
            </button>
          </section>
        )}

        <StatsBar stats={stats} color={course.color} label={course.label} />

        <div className="no-print" style={{ marginBottom: 16 }}>
          <PaceTracker
            startDate={startDate}
            doneDays={stats.doneDays}
            totalDays={stats.totalDays}
            sessionsPerWeek={isCore ? 4 : 7}
            key={activeCourse}
            courseId={activeCourse}
            color={course.color}
            onStartDateChange={setStartDate}
          />
        </div>

        <div style={{ marginBottom: 22 }}>
          <ActivityHeatmap activity={activity} color={course.color} />
        </div>

        <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <SearchBar ref={searchRef} value={search} onChange={setSearch} />
          </div>
          <button
            onClick={() => setFlaggedOnly((f) => !f)}
            aria-pressed={flaggedOnly}
            title="Show only flagged days"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "7px 10px",
              marginBottom: 20,
              borderRadius: "var(--radius)",
              border: `1px solid ${flaggedOnly ? course.color : "var(--rule)"}`,
              background: flaggedOnly ? "var(--paper-raised)" : "transparent",
              color: flaggedOnly ? course.color : "var(--ink-faint)",
              fontSize: 11.5,
              fontFamily: "inherit",
              flexShrink: 0,
            }}
          >
            <IconStar size={12} />
            Flagged
          </button>
        </div>

        {filteredPhases.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px 20px", color: "var(--ink-faint)" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
              <IconSearch size={22} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {flaggedOnly && !search ? "No flagged days yet" : `No results for \u201c${search}\u201d`}
            </div>
          </div>
        ) : (
          <div>
            {filteredPhases.map((phase) => (
              <PhaseSection
                key={phase.id}
                phase={phase}
                color={course.color}
                colorLight={course.colorLight}
                progress={progress}
                notes={notes}
                expandedDays={expandedDays}
                collapsed={!!collapsedPhases[phase.id]}
                onToggleCollapse={() => handleTogglePhase(phase.id)}
                onToggleDay={handleToggleDay}
                onToggleTask={handleToggleTask}
                onOpenNote={(dayId, dayTitle) => setNoteModal({ dayId, dayTitle })}
                onOpenGuide={handleOpenGuide}
                flags={flags}
                onToggleFlag={handleToggleFlag}
              />
            ))}
          </div>
        )}

        {!fl && course.resources && <CourseResources resources={course.resources} color={course.color} colorLight={course.colorLight} />}

        <div style={{ marginTop: 44, paddingTop: 18, borderTop: "1px solid var(--rule)", textAlign: "center", fontSize: 11.5, color: "var(--ink-faint)" }}>
          {synced ? "Progress saved to your account" : "Progress saved in your browser · sign in to save it to your account"}
          {activeCourse !== "time-series" && (
            <>
              {" · Curriculum by "}
              <a href="https://roadmap-one-gules.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                LearnPath A2Z
              </a>
            </>
          )}
        </div>
      </main>

      <FloatingActions onShowShortcuts={() => setShowShortcuts(true)} />

      {noteModal && (
        <NoteModal
          dayTitle={noteModal.dayTitle}
          initialNote={notes[noteModal.dayId] || ""}
          color={course.color}
          colorLight={course.colorLight}
          onSave={(note) => handleSaveNote(noteModal.dayId, note)}
          onClose={() => setNoteModal(null)}
        />
      )}

      {guideTarget && (
        <TaskGuideModal target={guideTarget} color={course.color} colorLight={course.colorLight} onClose={() => setGuideTarget(null)} />
      )}

      {showShortcuts && <ShortcutsHelp onClose={() => setShowShortcuts(false)} />}

      {showPalette && (
        <CommandPalette
          courses={COURSES}
          courseOrder={COURSE_ORDER}
          progress={progress}
          activeCourseId={activeCourse}
          onJump={handleJumpTo}
          onToggleTheme={toggleTheme}
          onExport={() => downloadExportBundle(progress, notes)}
          onClose={() => setShowPalette(false)}
        />
      )}
    </div>
  );
}
