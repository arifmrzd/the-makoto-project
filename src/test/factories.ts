import type { Assessment, Habit, HabitLog, Journal, Scores, Task, Week } from '@/types/entities'

const stamp = '2027-01-01T00:00:00.000Z'
const stamps = { createdAt: stamp, updatedAt: stamp }

export function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: crypto.randomUUID(),
    name: 'Kebiasaan',
    description: '',
    order: 0,
    activePeriods: [{ from: '2027-01-01', to: null }],
    ...stamps,
    ...overrides,
  }
}

export function makeLog(habit: Habit, date: string, completed = true): HabitLog {
  return { id: crypto.randomUUID(), habitId: habit.id, date, completed, ...stamps }
}

export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: crypto.randomUUID(),
    weekId: crypto.randomUUID(),
    order: 0,
    title: 'Tugas',
    cadence: 'daily',
    target: 5,
    completedDates: [],
    ...stamps,
    ...overrides,
  }
}

export function makeWeek(overrides: Partial<Week> = {}): Week {
  return {
    id: crypto.randomUUID(),
    phaseId: crypto.randomUUID(),
    number: 1,
    title: 'Minggu',
    description: 'Deskripsi',
    objective: 'Tujuan',
    guidance: ['Panduan'],
    successCriteria: ['Kriteria'],
    reflectionPrompt: 'Pertanyaan',
    reflection: '',
    completedAt: null,
    ...stamps,
    ...overrides,
  }
}

export function makeScores(value: number, overrides: Partial<Scores> = {}): Scores {
  return {
    emotionalControl: value,
    communication: value,
    independence: value,
    discipline: value,
    selfConfidence: value,
    empathy: value,
    personalGrowth: value,
    ...overrides,
  }
}

export function makeAssessment(overrides: Partial<Assessment> = {}): Assessment {
  return {
    id: crypto.randomUUID(),
    date: '2027-01-07',
    weekNumber: 1,
    scores: makeScores(3),
    reflection: '',
    createdAt: stamp,
    ...overrides,
  }
}

export function makeJournal(overrides: Partial<Journal> = {}): Journal {
  return {
    id: crypto.randomUUID(),
    date: '2027-01-05',
    template: 'free',
    title: '',
    content: '',
    answers: {},
    mood: null,
    tags: [],
    ...stamps,
    ...overrides,
  }
}
