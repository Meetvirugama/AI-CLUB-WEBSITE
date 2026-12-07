import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CourseResources as CourseResourcesData } from "../lib/types";
import { IconChevron, IconExternal } from "../lib/icons";

interface CourseResourcesProps {
  resources: CourseResourcesData;
  color: string;
  colorLight: string;
}

type SubTab = "sources" | "jd" | "portfolio" | "repo" | "reference";

const TAB_META: { key: SubTab; label: string }[] = [
  { key: "sources", label: "Source guide" },
  { key: "jd", label: "Coverage" },
  { key: "portfolio", label: "Portfolio project" },
  { key: "repo", label: "Repo structure" },
  { key: "reference", label: "Reference & papers" },
];

const CODE_BG = "oklch(20% 0.015 75)";
const CODE_INK = "oklch(92% 0.01 75)";

export default function CourseResources({ resources, color, colorLight }: CourseResourcesProps) {
  const [collapsed, setCollapsed] = useState(true);

  const availableTabs = TAB_META.filter((t) => {
    if (t.key === "sources") return resources.sourceGuide?.length;
    if (t.key === "jd") return !!resources.jdCoverage?.length;
    if (t.key === "portfolio") return !!(resources.portfolioBuildMap?.length || resources.portfolioSummary?.length);
    if (t.key === "repo") return !!(resources.repoStructure || resources.mentalModel);
    if (t.key === "reference") return !!resources.referenceMaterial?.length;
    return false;
  });

  const [activeTab, setActiveTab] = useState<SubTab>(availableTabs[0]?.key || "sources");

  if (availableTabs.length === 0) return null;

  return (
    <div style={{ marginTop: 20 }}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setCollapsed((c) => !c)}
        onKeyDown={(e) => e.key === "Enter" && setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 2px",
          borderTop: "1px solid var(--rule)",
          borderBottom: collapsed ? "1px solid var(--rule)" : "none",
          userSelect: "none",
        }}
      >
        <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-soft)" }}>Resources &amp; reference</span>
        <span style={{ color: "var(--ink-faint)", display: "flex", transform: collapsed ? "none" : "rotate(180deg)", transition: "transform 0.18s" }}>
          <IconChevron size={13} />
        </span>
      </div>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ borderBottom: "1px solid var(--rule)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0 18px", padding: "12px 2px 0" }}>
                {availableTabs.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setActiveTab(t.key)}
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      padding: "0 0 9px",
                      border: "none",
                      borderBottom: activeTab === t.key ? `2px solid ${color}` : "2px solid transparent",
                      background: "none",
                      color: activeTab === t.key ? "var(--ink)" : "var(--ink-faint)",
                      fontFamily: "inherit",
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div style={{ padding: "14px 2px 20px" }}>
                {activeTab === "sources" && <LinkTable items={resources.sourceGuide} color={color} />}

                {activeTab === "jd" && resources.jdCoverage && (
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {resources.jdCoverage.map((row, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 10,
                          padding: "8px 0",
                          borderTop: i === 0 ? "none" : "1px solid var(--rule)",
                        }}
                      >
                        <span style={{ fontSize: 12.5, color: "var(--ink-soft)", flex: 1 }}>{row.requirement}</span>
                        <span className="tabular" style={{ fontSize: 11, fontFamily: "var(--font-mono)", color, whiteSpace: "normal", textAlign: "right", maxWidth: "44%", overflowWrap: "anywhere" }}>
                          {row.coveredOn}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "portfolio" && (
                  <div>
                    {resources.portfolioTitle && (
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", marginBottom: 4 }}>{resources.portfolioTitle}</div>
                    )}
                    {resources.portfolioIntro && (
                      <div style={{ fontSize: 12.5, color: "var(--ink-soft)", lineHeight: 1.6, marginBottom: 12 }}>{resources.portfolioIntro}</div>
                    )}
                    {resources.portfolioBuildMap && (
                      <div style={{ display: "flex", flexDirection: "column", marginBottom: resources.portfolioSummary ? 14 : 0 }}>
                        {resources.portfolioBuildMap.map((row, i) => (
                          <div key={i} style={{ padding: "8px 0", borderTop: i === 0 ? "none" : "1px solid var(--rule)" }}>
                            <div style={{ display: "flex", gap: 8, alignItems: "baseline", marginBottom: 2 }}>
                              <span style={{ fontSize: 12.5, fontWeight: 600, color }}>{row.phase}</span>
                              <span className="tabular" style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--ink-faint)" }}>{row.days}</span>
                            </div>
                            <div style={{ fontSize: 12, color: "var(--ink-soft)", lineHeight: 1.5 }}>{row.whatGetsAdded}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {resources.portfolioSummary && (
                      <div>
                        <div
                          style={{
                            fontSize: 10.5,
                            fontFamily: "var(--font-mono)",
                            fontWeight: 600,
                            color: "var(--ink-faint)",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            marginBottom: 8,
                          }}
                        >
                          What you&apos;ll have when you finish
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                          {resources.portfolioSummary.map((item, i) => (
                            <div key={i} style={{ display: "flex", gap: 8, fontSize: 12.5, color: "var(--ink-soft)", lineHeight: 1.55 }}>
                              <span className="tabular" style={{ color, flexShrink: 0, fontFamily: "var(--font-mono)" }}>{i + 1}.</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "repo" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {resources.repoStructure && (
                      <div>
                        <div style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 7 }}>
                          Final repo structure
                        </div>
                        <pre style={{ fontSize: 11, lineHeight: 1.5, background: CODE_BG, color: CODE_INK, padding: "12px 14px", borderRadius: "var(--radius)", overflowX: "auto", fontFamily: "var(--font-mono)" }}>
                          {resources.repoStructure}
                        </pre>
                      </div>
                    )}
                    {resources.mentalModel && (
                      <div>
                        <div style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 7 }}>
                          Mental model
                        </div>
                        <pre style={{ fontSize: 11, lineHeight: 1.6, background: CODE_BG, color: CODE_INK, padding: "12px 14px", borderRadius: "var(--radius)", overflowX: "auto", whiteSpace: "pre-wrap", fontFamily: "var(--font-mono)" }}>
                          {resources.mentalModel}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "reference" && resources.referenceMaterial && <LinkTable items={resources.referenceMaterial} color={color} />}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LinkTable({ items, color }: { items: { label: string; url?: string; description: string }[]; color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {items.map((item, i) => (
        <div key={i} style={{ padding: "9px 0", borderTop: i === 0 ? "none" : "1px solid var(--rule)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 2 }}>
            {item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, fontWeight: 600, color, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}>
                {item.label} <IconExternal size={10} />
              </a>
            ) : (
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{item.label}</span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", lineHeight: 1.5 }}>{item.description}</div>
        </div>
      ))}
    </div>
  );
}
