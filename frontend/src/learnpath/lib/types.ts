export type TaskType = "video" | "paper" | "hands_on" | "practice";

export interface Task {
  id: string;
  type: TaskType;
  label: string;
  description: string;
  url?: string; // YouTube link or docs link
}

export interface Day {
  id: string;
  day: number;
  title: string;
  tasks: Task[];
  topics: string[];
  isNew?: boolean;
}

export interface Phase {
  id: string;
  title: string;
  days: Day[];
  isNew?: boolean;
}

export interface LinkItem {
  label: string;
  url?: string;
  description: string;
}

export interface JDCoverageItem {
  requirement: string;
  coveredOn: string;
}

export interface CourseResources {
  sourceGuide: LinkItem[];
  jdCoverage?: JDCoverageItem[];
  referenceMaterial?: LinkItem[];
  portfolioTitle?: string;
  portfolioIntro?: string;
  portfolioBuildMap?: { phase: string; days: string; whatGetsAdded: string }[];
  portfolioSummary?: string[];
  repoStructure?: string;
  mentalModel?: string;
}

export interface Course {
  id: string;
  label: string;
  icon: string;
  color: string;
  colorDark: string;
  colorLight: string;
  totalDays: number;
  phases: Phase[];
  resources?: CourseResources;
}

export interface Progress {
  [key: string]: boolean;
}

export interface Notes {
  [dayId: string]: string;
}

export interface GuideStep {
  title: string;
  detail: string;
  code?: string;
  /** Context/heads-up line (e.g. "Priority within the day: ...") rather than
   *  a discrete action — rendered without a checkbox. */
  note?: boolean;
}

export interface AppState {
  progress: Progress;
  notes: Notes;
}
