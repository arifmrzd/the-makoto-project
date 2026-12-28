# PRD: THE MAKOTO PROJECT

This document sums up the product specification and records the rules that the specification left open.

## Goal

A personal self-development app: 12 weeks, one person, one device. The motto is "Quiet mind. Strong will. Meaningful life."

The attitude it trains is inspired by the calm, independent, and empathetic qualities of Makoto Yuki (Persona 3). The app does not ask anyone to imitate a fictional character, suppress emotions, or withdraw from other people. Every text has to pass that rule, in both languages.

## User

One person, without an account. The primary language is Indonesian. English is the second one, since version 1.1. The app is used briefly every morning and evening, most often on an Android phone.

## Scope of V1

| Module | Content |
| --- | --- |
| Onboarding | Purpose, program overview, name, motto, start date, data setup |
| Home | Greeting, date, phase, week, daily progress, checklist, streak, focus, week progress, latest journal entry, quick actions |
| Journey | 4 phases, 12 weeks with full content, tasks, criteria, reflection |
| Habits | 7 starter habits, habits of your own, archive, history, calendar, streaks |
| Journal | Create, read, edit, delete, mood, tags, date filter, search, calendar, reflection template, autosave |
| P.A.U.S.E | A 5-step guide, examples, questions, notes on your own experience |
| Personal Code | 10 principles |
| Assessment | 7 dimensions, a scale of 1 to 5, history |
| Analytics | Radar, trend, habits, streaks, summary, comparison, journey progress |
| Profile, Settings, Data | Identity, language, theme, threshold, reminder, export, import, reset |

Outside V1: accounts, a backend, cloud sync, more than one user.

## Rules that were decided

1. **Dates.** Everything counted per day uses the local calendar date of the device, as `YYYY-MM-DD`.
2. **Active habits.** Every habit stores the periods in which it is active. It counts on a date only if one of those periods contains that date. Archiving or adding a habit does not change days that have passed. The seven starter habits are active from the day of onboarding, or from the start date if that is earlier. An archived habit still counts today if it was already done today.
3. **Successful day.** `done x 100 >= threshold x number of active habits`. The default threshold is 70, and the choices are 50, 60, 70, 80, and 100. A new threshold recalculates every day, and the settings page says so.
4. **Streak.** The number of successful days in a row. Today adds to the streak once it is successful, but it does not break the streak before the day is over. Days without active habits are skipped. The longest streak never disappears because of one missed day.
5. **No data is not zero.** A day or week without records shows "no record" instead of 0%. Once a range has records, the empty past days in it count as not done, and the number of recorded days is shown as well. Today counts only after something has been recorded.
6. **Program weeks.** Day 1 is the start date. Week n contains days `7(n-1)+1` to `7n`. The start date may be in the future or in the past. The weeks in Analytics are program weeks, not calendar weeks.
7. **Weekly tasks.** A daily task has a target number of days, and a weekly task has a target of one. The progress of a week is the number of steps reached divided by the sum of the targets.
8. **Completing a week.** Only the user marks a week as complete, and the user can reopen it. Journey progress is the number of completed weeks divided by 12.
9. **The order is suggested, not locked.** Any week can be opened. The week page says so when its dates have not come yet.
10. **Assessment.** Every assessment is a new entry. An old one is never overwritten. The score is a subjective reflection, not a diagnosis.
11. **P.A.U.S.E.** Notes on an experience are stored as journal entries with the `pause` template, so search, the calendar, and backups include them.
12. **Import.** An import always replaces all data, after the file is found valid, the preview is shown, and the user agrees. If it fails halfway, the old data is intact.
13. **Autosave.** Journal entries, daily notes, and week reflections save themselves, and the status is visible. Text typed just before a tab closes must not get lost.
14. **Updates.** A new version waits for the user's approval, so that it does not interrupt someone who is writing.
15. **Reminder.** Without a server, a browser can show notifications only while the app is open or running in the background. The settings page states this limit.
16. **Language.** The app opens in Indonesian until the user chooses English. The choice belongs to the device and is not part of the data. Text that comes with the app follows the language. Text that the user wrote or changed is never translated. Deleting all data keeps the language, because the welcome screen has to stay readable.

## Acceptance criteria

These follow section 15 of the specification. The evidence for each one is in [DEVELOPMENT.md](DEVELOPMENT.md).
