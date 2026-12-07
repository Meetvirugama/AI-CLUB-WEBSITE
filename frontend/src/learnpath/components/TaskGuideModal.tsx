import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GuideStep } from "../lib/types";
import { loadGuideChecks, saveGuideChecks } from "../lib/storage";
import { IconClose, IconCompass, IconCheck } from "../lib/icons";

export interface GuideTarget {
  courseId: string;
  courseLabel: string;
  dayId: string;
  dayNumber: number;
  dayTitle: string;
  topics: string[];
  taskId: string;
  taskLabel: string;
  taskDescription: string;
}

interface TaskGuideModalProps {
  target: GuideTarget;
  color: string;
  colorLight: string;
  onClose: () => void;
}

type FetchState = "loading" | "ready" | "error";

export default function TaskGuideModal({ target, color, onClose }: TaskGuideModalProps) {
  const [state, setState] = useState<FetchState>("loading");
  const [steps, setSteps] = useState<GuideStep[]>([]);
  const [error, setError] = useState<string>("");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const guideKey = `${target.courseId}:${target.dayId}:${target.taskId}`;
  const fetchedRef = useRef(false);

  useEffect(() => {
    setChecks(loadGuideChecks());
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    runFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runFetch() {
    setState("loading");
    setError("");
    try {
      const found = target.courseId === "genai-core"
        ? (await import("../data/genai-core-guides")).CORE_GUIDES[guideKey]
        : (await import("../data/ml-dl-core-guides")).ML_DL_GUIDES[guideKey] ?? (await import("../data/guides")).GUIDES[guideKey];
      if (!found) throw new Error("No guide found for this task yet.");
      setSteps(found);
      setState("ready");
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  function toggleStep(i: number) {
    const key = `${guideKey}__${i}`;
    const next = { ...checks, [key]: !checks[key] };
    setChecks(next);
    saveGuideChecks(next);
  }

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
  }

  const checkableSteps = steps.filter((s) => !s.note);
  const doneCount = steps.filter((s, i) => !s.note && checks[`${guideKey}__${i}`]).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--overlay)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 20,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        style={{
          background: "var(--paper-raised)",
          border: "1px solid var(--rule)",
          borderRadius: "var(--radius-lg)",
          padding: 24,
          width: "100%",
          maxWidth: 620,
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          gap: 15,
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 10.5,
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                color,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 5,
              }}
            >
              <IconCompass size={11} />
              Guide me · Day {target.dayNumber}
            </div>
            <h2 id="guide-modal-title" style={{ fontSize: 16, fontWeight: 600, color: "var(--ink)" }}>
              {target.taskLabel} — {target.dayTitle}
            </h2>
            {state === "ready" && steps.length > 0 && (
              <div className="tabular" style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 4, fontFamily: "var(--font-mono)" }}>
                {doneCount}/{checkableSteps.length} steps checked off
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: "none", border: "none", color: "var(--ink-faint)", padding: "2px 4px", flexShrink: 0 }}
          >
            <IconClose size={16} />
          </button>
        </div>

        <div style={{ overflowY: "auto", paddingRight: 4 }}>
          {state === "loading" && (
            <div style={{ padding: "28px 4px", display: "flex", justifyContent: "center" }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                style={{ width: 24, height: 24, borderRadius: "50%", border: `3px solid var(--rule)`, borderTopColor: color }}
              />
            </div>
          )}

          {state === "error" && (
            <div
              style={{
                padding: "15px 14px",
                borderRadius: "var(--radius)",
                background: "var(--paper-sunken)",
                border: "1px solid var(--rule-strong)",
                color: "var(--ink-soft)",
                fontSize: 12.5,
                lineHeight: 1.6,
              }}
            >
              {error}
              <div style={{ marginTop: 10 }}>
                <button
                  onClick={runFetch}
                  style={{
                    padding: "6px 13px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--rule-strong)",
                    background: "var(--paper)",
                    color: "var(--ink)",
                    fontSize: 12,
                    fontWeight: 500,
                    fontFamily: "inherit",
                  }}
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {state === "ready" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {(() => {
                let stepNum = 0;
                return steps.map((step, i) => {
                  const key = `${guideKey}__${i}`;
                  const checked = !!checks[key];

                  if (step.note) {
                    return (
                      <div
                        key={i}
                        style={{
                          padding: "9px 12px",
                          borderRadius: "var(--radius)",
                          background: "var(--paper-sunken)",
                          borderLeft: "2px solid var(--rule-strong)",
                          fontSize: 12,
                          color: "var(--ink-soft)",
                          lineHeight: 1.55,
                        }}
                      >
                        {step.detail || step.title}
                      </div>
                    );
                  }

                  stepNum += 1;
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: "11px 12px",
                        borderRadius: "var(--radius)",
                        background: checked ? "var(--paper-sunken)" : "transparent",
                        border: "1px solid var(--rule)",
                      }}
                    >
                      <button
                        onClick={() => toggleStep(i)}
                        aria-label={checked ? "Mark step incomplete" : "Mark step complete"}
                        style={{
                          width: 19,
                          height: 19,
                          borderRadius: "var(--radius-sm)",
                          border: `1.5px solid ${checked ? color : "var(--rule-strong)"}`,
                          background: checked ? color : "transparent",
                          color: "var(--paper)",
                          flexShrink: 0,
                          marginTop: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {checked && <IconCheck size={11} />}
                      </button>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: checked ? color : "var(--ink)",
                            marginBottom: step.detail ? 3 : 0,
                            textDecoration: checked ? "line-through" : "none",
                          }}
                        >
                          <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontWeight: 500, marginRight: 5 }}>
                            {stepNum}.
                          </span>
                          {step.title}
                        </div>
                        {step.detail && <div style={{ fontSize: 12, color: "var(--ink-soft)", lineHeight: 1.55 }}>{step.detail}</div>}
                        {step.code && (
                          <div style={{ marginTop: 8, position: "relative" }}>
                            <pre
                              style={{
                                margin: 0,
                                padding: "10px 12px",
                                borderRadius: "var(--radius-sm)",
                                background: "oklch(20% 0.015 75)",
                                color: "oklch(92% 0.01 75)",
                                fontSize: 11.5,
                                lineHeight: 1.6,
                                overflowX: "auto",
                                fontFamily: "var(--font-mono)",
                              }}
                            >
                              <code>{step.code}</code>
                            </pre>
                            <button
                              onClick={() => copyCode(step.code!)}
                              title="Copy"
                              style={{
                                position: "absolute",
                                top: 6,
                                right: 6,
                                fontSize: 10,
                                padding: "3px 7px",
                                borderRadius: "var(--radius-sm)",
                                border: "1px solid oklch(40% 0.02 75)",
                                background: "oklch(26% 0.015 75)",
                                color: "oklch(80% 0.01 75)",
                                fontFamily: "inherit",
                              }}
                            >
                              Copy
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}

              <div style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 2, lineHeight: 1.5 }}>
                Step-by-step breakdown of the task above — check the linked video/docs for anything unfamiliar.
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
