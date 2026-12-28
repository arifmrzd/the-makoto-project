import { z } from 'zod'
import { isDateKey } from '@/utils/date'

export const DIMENSIONS = [
  'emotionalControl',
  'communication',
  'independence',
  'discipline',
  'selfConfidence',
  'empathy',
  'personalGrowth',
] as const
export const MOODS = ['calm', 'happy', 'neutral', 'tired', 'anxious', 'sad', 'angry'] as const
export const JOURNAL_TEMPLATES = ['free', 'daily', 'pause'] as const
export const THEMES = ['dark', 'light', 'system'] as const

/** Local calendar date, `YYYY-MM-DD`. */
export type DateKey = string
export type Dimension = (typeof DIMENSIONS)[number]
export type Mood = (typeof MOODS)[number]
export type JournalTemplate = (typeof JOURNAL_TEMPLATES)[number]
export type Theme = (typeof THEMES)[number]

const id = z.uuid()
const dateKey = z.string().refine(isDateKey, 'Tanggal tidak valid')
const timestamp = z.iso.datetime()
const stamps = { createdAt: timestamp, updatedAt: timestamp }

export const userProfileSchema = z.object({
  id,
  displayName: z.string().trim().min(1, 'Nama wajib diisi').max(40, 'Nama maksimal 40 karakter'),
  motto: z.string().trim().min(1, 'Moto wajib diisi').max(160, 'Moto maksimal 160 karakter'),
  startDate: dateKey.refine(
    (date) => date >= '2020-01-01' && date <= '2100-12-31',
    'Tanggal mulai harus antara tahun 2020 dan 2100',
  ),
  ...stamps,
})

export const phaseSchema = z.object({
  id,
  number: z.int().min(1).max(4),
  name: z.string().min(1),
  description: z.string(),
  topics: z.array(z.string()),
  ...stamps,
})

export const weekSchema = z.object({
  id,
  phaseId: id,
  number: z.int().min(1).max(12),
  title: z.string().min(1),
  description: z.string(),
  objective: z.string(),
  guidance: z.array(z.string()),
  successCriteria: z.array(z.string()),
  reflectionPrompt: z.string(),
  reflection: z.string(),
  completedAt: timestamp.nullable(),
  ...stamps,
})

export const taskSchema = z.object({
  id,
  weekId: id,
  order: z.int().min(0),
  title: z.string().min(1),
  cadence: z.enum(['daily', 'weekly']),
  /** Distinct days needed: 1 for a weekly task. */
  target: z.int().min(1).max(7),
  completedDates: z.array(dateKey),
  ...stamps,
})

export const habitSchema = z.object({
  id,
  name: z
    .string()
    .trim()
    .min(1, 'Nama kebiasaan wajib diisi')
    .max(80, 'Nama kebiasaan maksimal 80 karakter'),
  description: z.string().trim().max(200, 'Keterangan maksimal 200 karakter'),
  order: z.int().min(0),
  /** Inclusive ranges, oldest first. `to: null` means still active. */
  activePeriods: z.array(z.object({ from: dateKey, to: dateKey.nullable() })),
  ...stamps,
})

export const habitLogSchema = z.object({
  id,
  habitId: id,
  date: dateKey,
  completed: z.boolean(),
  ...stamps,
})

export const journalSchema = z.object({
  id,
  date: dateKey,
  template: z.enum(JOURNAL_TEMPLATES),
  title: z.string(),
  content: z.string(),
  answers: z.record(z.string(), z.string()),
  mood: z.enum(MOODS).nullable(),
  tags: z.array(z.string().min(1)),
  ...stamps,
})

const score = z.int().min(1).max(5)

export const scoresSchema = z.object({
  emotionalControl: score,
  communication: score,
  independence: score,
  discipline: score,
  selfConfidence: score,
  empathy: score,
  personalGrowth: score,
})

export const assessmentSchema = z.object({
  id,
  date: dateKey,
  /** Null when submitted before the program starts or after week 12. */
  weekNumber: z.int().min(1).max(12).nullable(),
  scores: scoresSchema,
  reflection: z.string(),
  createdAt: timestamp,
})

export const dailyNoteSchema = z.object({
  id,
  date: dateKey,
  focus: z.string(),
  note: z.string(),
  ...stamps,
})

export const appSettingsSchema = z.object({
  id,
  theme: z.enum(THEMES),
  /** Percent of active habits that makes a day successful. */
  successThreshold: z.int().min(10).max(100),
  reminderEnabled: z.boolean(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Jam tidak valid'),
  onboardingCompletedAt: timestamp.nullable(),
  lastBackupAt: timestamp.nullable(),
  ...stamps,
})

export interface UserProfile extends z.infer<typeof userProfileSchema> {}
export interface Phase extends z.infer<typeof phaseSchema> {}
export interface Week extends z.infer<typeof weekSchema> {}
export interface Task extends z.infer<typeof taskSchema> {}
export interface Habit extends z.infer<typeof habitSchema> {}
export interface HabitLog extends z.infer<typeof habitLogSchema> {}
export interface Journal extends z.infer<typeof journalSchema> {}
export interface Scores extends z.infer<typeof scoresSchema> {}
export interface Assessment extends z.infer<typeof assessmentSchema> {}
export interface DailyNote extends z.infer<typeof dailyNoteSchema> {}
export interface AppSettings extends z.infer<typeof appSettingsSchema> {}
