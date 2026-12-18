export interface ScheduleDayItem {
  dateLabel: string;
  title: string;
  bullets: string[];
}

export interface ParsedEventDescription {
  introParagraphs: string[];
  scheduleHeading: string | null;
  scheduleItems: ScheduleDayItem[];
  outroParagraphs: string[];
  plainBullets: string[];
}

const MONTH_PATTERN =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';

const DATE_LINE_RE = new RegExp(
  `^(\\d{1,2}\\s+${MONTH_PATTERN}(?:\\s+\\d{4})?|${MONTH_PATTERN}\\s+\\d{1,2}(?:,?\\s+\\d{4})?|Day\\s+\\d+)\\s*[—–\\-:]\\s*(.+)$`,
  'i'
);

const SCHEDULE_HEADING_RE = /^(?:event\s+)?schedule\s*:?\s*(.*)$/i;
const BULLET_LINE_RE = /^(?:[-•–*]|\d+[.)])\s+(.+)$/;

/**
 * Normalizes descriptions that may have been pasted with or without line breaks
 * into structured intro paragraphs, a day-by-day schedule, and closing notes.
 */
export function parseEventDescription(raw?: string | null): ParsedEventDescription {
  if (!raw || !raw.trim()) {
    return {
      introParagraphs: [],
      scheduleHeading: null,
      scheduleItems: [],
      outroParagraphs: [],
      plainBullets: [],
    };
  }

  let normalized = raw.replace(/\r\n/g, '\n').trim();

  // If the text has no newlines at all (inline pasted), insert line breaks
  // before "Event Schedule:", before date headers, and before inline " - " bullets
  // inside the schedule section.
  if (!normalized.includes('\n')) {
    normalized = normalized.replace(/\s*((?:Event\s+)?Schedule\s*:)/gi, '\n$1\n');
    const inlineDateRe = new RegExp(
      `\\s+(?=(\\d{1,2}\\s+${MONTH_PATTERN}(?:\\s+\\d{4})?|Day\\s+\\d+)\\s*[—–\\-])`,
      'gi'
    );
    normalized = normalized.replace(inlineDateRe, '\n');

    const scheduleIdx = normalized.search(/(?:Event\s+)?Schedule\s*:/i);
    if (scheduleIdx !== -1) {
      const before = normalized.slice(0, scheduleIdx);
      const after = normalized.slice(scheduleIdx).replace(/\s+-\s+/g, '\n- ');
      normalized = before + after;
    }
  }

  const rawLines = normalized.split('\n');
  const introParagraphs: string[] = [];
  const plainBullets: string[] = [];
  const scheduleItems: ScheduleDayItem[] = [];
  const outroParagraphs: string[] = [];

  let scheduleHeading: string | null = null;
  let inSchedule = false;
  let inOutro = false;
  let currentItem: ScheduleDayItem | null = null;
  let sawBlankAfterScheduleItem = false;

  for (const rawLine of rawLines) {
    const line = rawLine.trim();

    if (!line) {
      if (inSchedule && currentItem) {
        sawBlankAfterScheduleItem = true;
      }
      continue;
    }

    const headingMatch = line.match(SCHEDULE_HEADING_RE);
    if (headingMatch && !inSchedule) {
      inSchedule = true;
      scheduleHeading = 'Event Schedule';
      const remainder = headingMatch[1]?.trim();
      if (remainder) {
        const remDate = remainder.match(DATE_LINE_RE);
        if (remDate) {
          currentItem = {
            dateLabel: remDate[1].trim(),
            title: remDate[2].trim(),
            bullets: [],
          };
          scheduleItems.push(currentItem);
          sawBlankAfterScheduleItem = false;
        }
      }
      continue;
    }

    const dateMatch = line.match(DATE_LINE_RE);
    if (dateMatch) {
      inSchedule = true;
      inOutro = false;
      if (!scheduleHeading) scheduleHeading = 'Event Schedule';
      currentItem = {
        dateLabel: dateMatch[1].trim(),
        title: dateMatch[2].trim(),
        bullets: [],
      };
      scheduleItems.push(currentItem);
      sawBlankAfterScheduleItem = false;
      continue;
    }

    const bulletMatch = line.match(BULLET_LINE_RE);
    if (bulletMatch) {
      const text = bulletMatch[1].trim();
      if (inSchedule && currentItem && !inOutro) {
        currentItem.bullets.push(text);
        sawBlankAfterScheduleItem = false;
      } else {
        plainBullets.push(text);
      }
      continue;
    }

    // Plain text line
    if (!inSchedule) {
      introParagraphs.push(line);
    } else if (inOutro || sawBlankAfterScheduleItem || /^organized by\b/i.test(line)) {
      inOutro = true;
      outroParagraphs.push(line);
    } else if (currentItem) {
      // Handle a closing line right after a concluding day (e.g. "25 December — Event Conclusion")
      // when there was no blank line in between.
      if (currentItem.bullets.length === 0 && /conclusion|closing|wrap[\s-]?up|finale/i.test(currentItem.title)) {
        inOutro = true;
        outroParagraphs.push(line);
      } else {
        currentItem.bullets.push(line);
      }
    }
  }

  return {
    introParagraphs,
    scheduleHeading,
    scheduleItems,
    outroParagraphs,
    plainBullets,
  };
}

/**
 * Formats an event's start (and optional end) date cleanly for pill badges.
 */
export function formatEventDateRange(
  startDate?: string,
  endDate?: string,
  fallbackLabel?: string
): string | null {
  const parseDate = (d?: string) => {
    if (!d) return null;
    const iso = d.includes('T') ? d : `${d}T00:00:00+05:30`;
    const parsed = new Date(iso);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const start = parseDate(startDate);
  const end = parseDate(endDate);

  if (!start) return fallbackLabel || startDate || null;

  const fmtDayMonth = (d: Date) =>
    d.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
    });

  const fmtFull = (d: Date) =>
    d.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  if (end && end.toDateString() !== start.toDateString()) {
    const sameYear = start.getFullYear() === end.getFullYear();
    return sameYear
      ? `${fmtDayMonth(start)} – ${fmtFull(end)}`
      : `${fmtFull(start)} – ${fmtFull(end)}`;
  }

  return fmtFull(start);
}
