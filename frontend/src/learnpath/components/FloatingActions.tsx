import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconArrowUp, IconKeyboard } from "../lib/icons";

interface FloatingActionsProps {
  onShowShortcuts: () => void;
}

export default function FloatingActions({ onShowShortcuts }: FloatingActionsProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="no-print" style={{ position: "fixed", left: 18, bottom: 18, zIndex: 150, display: "flex", flexDirection: "column", gap: 7 }}>
      <button
        onClick={onShowShortcuts}
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts (?)"
        style={{
          width: 34,
          height: 34,
          borderRadius: "var(--radius)",
          border: "1px solid var(--rule)",
          background: "var(--paper-raised)",
          color: "var(--ink-faint)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 8px oklch(20% 0.02 75 / 0.12)",
        }}
      >
        <IconKeyboard size={14} />
      </button>
      <AnimatePresence>
        {visible && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            title="Back to top"
            style={{
              width: 34,
              height: 34,
              borderRadius: "var(--radius)",
              border: "1px solid var(--rule)",
              background: "var(--paper-raised)",
              color: "var(--ink-faint)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 8px oklch(20% 0.02 75 / 0.12)",
            }}
          >
            <IconArrowUp size={14} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
