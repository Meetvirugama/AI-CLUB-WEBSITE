import { Course, Progress } from "./types";
import { taskKey } from "./storage";

export interface CourseStats {
  totalDays: number;
  doneDays: number;
  totalTasks: number;
  doneTasks: number;
  pct: number;
}

export function getCourseStats(course: Course, progress: Progress): CourseStats {
  let totalDays = 0;
  let doneDays = 0;
  let totalTasks = 0;
  let doneTasks = 0;

  for (const phase of course.phases) {
    for (const day of phase.days) {
      totalDays++;
      const allDone = day.tasks.every((t) => progress[taskKey(day.id, t.id)]);
      if (allDone && day.tasks.length > 0) doneDays++;
      for (const task of day.tasks) {
        totalTasks++;
        if (progress[taskKey(day.id, task.id)]) doneTasks++;
      }
    }
  }

  const pct = totalDays > 0 ? Math.round((doneDays / totalDays) * 100) : 0;
  return { totalDays, doneDays, totalTasks, doneTasks, pct };
}

export function getGlobalStats(
  courses: Record<string, Course>,
  progress: Progress
) {
  let totalDays = 0;
  let doneDays = 0;
  let totalTasks = 0;
  let doneTasks = 0;

  for (const course of Object.values(courses)) {
    const s = getCourseStats(course, progress);
    totalDays += s.totalDays;
    doneDays += s.doneDays;
    totalTasks += s.totalTasks;
    doneTasks += s.doneTasks;
  }

  const pct = totalDays > 0 ? Math.round((doneDays / totalDays) * 100) : 0;
  return { totalDays, doneDays, totalTasks, doneTasks, pct };
}

export function getDayTaskStats(
  dayId: string,
  taskIds: string[],
  progress: Progress
) {
  const done = taskIds.filter((id) => progress[taskKey(dayId, id)]).length;
  return { done, total: taskIds.length };
}
