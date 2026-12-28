import { z } from 'zod'
import { isDateKey } from '@/utils/date'
import { t } from '@/utils/language'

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
const dateKey = z.string().refine(isDateKey, t('Tanggal tidak valid', 'This date is not valid'))
const timestamp = z.iso.datetime()
const stamps = { createdAt: timestamp, updatedAt: timestamp }

export const userProfileSchema = z.object({
  id,
  displayName: z
    .string()
    .trim()
    .min(1, t('Nama wajib diisi', 'Enter a name'))
    .max(40, t('Nama maksimal 40 karakter', 'The name can have at most 40 characters')),
  motto: z
    .string()
    .trim()
    .min(1, t('Moto wajib diisi', 'Enter a motto'))
    .max(160, t('Moto maksimal 160 karakter', 'The motto can have at most 160 characters')),
  startDate: dateKey.refine(
    (date) => date >= '2020-01-01' && date <= '2100-12-31',
    t('Tanggal mulai harus antara tahun 2020 dan 2100', 'The start date must be between 2020 and 2100'),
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
    .min(1, t('Nama kebiasaan wajib diisi', 'Enter a name for the habit'))
    .max(80, t('Nama kebiasaan maksimal 80 karakter', 'The habit name can have at most 80 characters')),
  description: z
    .string()
    .trim()
    .max(200, t('Keterangan maksimal 200 karakter', 'The description can have at most 200 characters')),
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
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, t('Jam tidak valid', 'This time is not valid')),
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
