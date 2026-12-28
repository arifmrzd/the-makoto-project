# Release test report

Version 1.1.0, 28 December 2026. Google Chrome 159, Windows 11, Node 26.15.

## Result

| Check | Result |
| --- | --- |
| Unit and integration tests, `npm test` | 215 passed, 0 failed |
| Browser tests, `npm run test:e2e` | 106 passed, 0 failed, at phone and desktop size |
| TypeScript, ESLint, build | No errors. One warning about file size, explained in [ARCHITECTURE.md](ARCHITECTURE.md#technical-decisions) |
| Every control clicked | 1,102 steps in ten rounds, in two languages. 0 failed, 0 console messages |
| Accessibility | 18 pages, two themes, two widths, two languages. The 20 remaining notes per language were checked and are harmless: 12 unnamed groups that come from the browser or Recharts, and 8 calendar icons that use the browser's own focus ring |
| Obstacles to installation according to Chrome | None |
| Style sheet, now built only from the app's own files | 68 screenshots are identical before and after this change |

## Two languages

- The click log below was run in Indonesian and in English. Every text that appeared in English was recorded, 1,074 different ones. Nothing Indonesian was left, apart from two things that are meant to be: the name of the language itself, and the error screen, which shows both languages.
- 19 addresses were measured at 320, 360, 412, 768, 1024, and 1280 pixels in both languages. No element leaves its card, and no label or choice is cut off.
- A backup made in Indonesian was restored in English, and the other way around. The built-in texts follow the language of the device, and the user's own texts are identical.

English words are longer, and that broke three things. All three are fixed, and each has a test:

| Defect | Fix |
| --- | --- |
| The table of the seven dimensions was up to 37 pixels wider than its card on a 320 pixel screen | A shorter column title, and dates may take two lines |
| Two labels of the radar chart were cut off by up to 7 pixels | The center of the chart moves left in English |
| The longest choice under Score shown was cut off by 13 pixels | A shorter name |

## Without a server and without internet

1. The app was opened once from a local server.
2. The server was stopped, the network was cut, and Chrome was closed.
3. Chrome was opened again. Onboarding, checking habits, the journal, weeks, analytics, the assessment, P.A.U.S.E, and the data page all worked.
4. Chrome was closed and opened once more. The checked habit and the journal entry were still there.

There were no error messages. While 15 pages were open and in use, the app only contacted its own address. It has no links to other sites.

## Published address

https://arifmrzd.github.io/the-makoto-project/

Version 1.1.0 was tested there on 28 December 2026, in Chrome at the size of a Pixel 7:

1. A browser that still had version 1.0, with data in it, offered the update. After the reload it was still in Indonesian, and the data was complete: two checked habits, a renamed habit, a journal entry, and a week reflection.
2. The same browser was switched to English. The built-in habits changed to English. The renamed habit, the journal entry, and the reflection stayed the way they were written. English still worked after a reload without internet.
3. Two new browsers, one in Indonesian and one in English, were cut off from the internet after the first visit. Onboarding, seven habits, six pages, and a journal entry all worked, and everything was still there after Chrome was closed and opened again.
4. Chrome reported no obstacle to installation. The app only contacted its own address, and there were no error messages.

## Not tested

- Safari and Firefox.
- Installation on a real phone.
- The English texts have not been read by a native speaker.

## Click log

Eight rounds covered Indonesian and English, the Night and Day themes, and phone and desktop size, with 109 to 111 steps each. After them, one last change removed unused styles from the style sheet. On that final build, both languages were clicked through once more, in the Night theme at phone size, with 111 steps each. Everything worked. The names below are the English ones.

### Onboarding

| Action | Result |
| --- | --- |
| The language button, twice | reloads in the other language, then back again |
| See the program | four phases appear |
| Back | first step |
| Set up my program | the form, Back, then the list of phases |
| Submit an empty form | "Enter a name" |
| Name, motto, date, Start the program | Home |

### Menu

| Action | Result |
| --- | --- |
| Journey | Journey |
| Habits | Habits |
| Journal | Journal |
| Analytics | Analytics |
| Profile | Profile |
| Home | Good evening, Arif |
| Skip to content | focus moves to the content |
| Collapse menu (desktop only) | only icons, the menu still works, then wide again |

### Home

| Action | Result |
| --- | --- |
| Moon of day 1 | Monday, 4 January 2027 |
| Moon of day 3 | Wednesday, 6 January 2027 |
| Moon of day 7 | Sunday, 10 January 2027 |
| A day that has not come yet | checkboxes are off, the focus can be written |
| Seven habits checked one by one | the percentage climbs to 100% |
| One of them unchecked | 86% |
| Today's focus | Saved, and still there after a reload |
| Manage | Habits |
| Open week 1 | Naming your emotions |
| Write today's reflection | Daily reflection |
| Go through P.A.U.S.E | P.A.U.S.E |
| Take the weekly assessment | Weekly assessment |
| Open today's details | Wednesday, 6 January 2027 |
| Latest journal entry | that entry |

### Journey

| Action | Result |
| --- | --- |
| 12 weeks opened one by one, then the back link | works |
| Week 1, every task checked | the number of steps goes up |
| Week 1, Mark week as complete | a message, closed with its button |
| Week 1, Reopen | can be completed again |
| Week 1, reflection | Saved, and still there after a reload |
| Week 1, Week 2 | goes forward, suggests week 1, then goes back |
| Week 2, the Week 1 button | goes back |

### Habits

| Action | Result |
| --- | --- |
| Add habit | a dialog, Escape closes it, focus returns |
| Cancel in the dialog | closed |
| Empty name | a message, then saved |
| Eight checkboxes unchecked and checked | works |
| Calendar, previous and next month | works |
| A date in the calendar | day details |
| History link | habit details |
| Habit details, Edit | the new name |
| Habit details, calendar back and forward, a date | day details |
| Habit details, Archive, then Cancel | still active |
| Habit details, Archive | a message, Reactivate, then active |
| Archived list opened, a name | details, Reactivate, then back in today's list |

### Day details

| Action | Result |
| --- | --- |
| Previous and Next | works |
| A habit on a past day checked | "1 of 7" |
| A task of the week checked | works |
| Focus and note | Saved, and still there |
| Write a reflection for this date | the editor with the same date |
| Link to a journal entry | that entry |

### Journal

| Action | Result |
| --- | --- |
| Write a daily reflection | six questions |
| Write freely | the editor, which refuses a future date |
| Editor, eight mood choices | works |
| Editor, title, text, tags, save status, Done | readable |
| Reading an entry, Edit | the editor with its text |
| Search | 1 of 2, Clear filters, then all of them |
| Nothing matches | an explanation |
| Filters opened | mood, tag, from, to |
| Calendar opened | a date filters, the month changes, closed again |
| List | the entry, Delete, Cancel, and it is still there |
| Reading an entry, Delete entry | gone from the list |

### Analytics and assessment

| Action | Result |
| --- | --- |
| Empty Analytics, Take the assessment | the form, back, then Analytics |
| Assessment, submit empty | seven messages, focus on the first |
| Assessment, each of the five scores for all seven dimensions | works |
| Assessment, reflection and Save assessment | Analytics |
| A second assessment | the comparison appears |
| Assessment, history opened | the reflection is readable |
| Analytics, another assessment, a comparison, No comparison | works |
| Analytics, three ranges | works |
| Analytics, eight choices under Score shown | the chart title follows |
| Analytics, Open journey | Journey |

### Profile

| Action | Result |
| --- | --- |
| Edit profile: empty name | a message, save, then the new name |
| Cancel in the dialog | closed |
| Personal Code | the page, back, then Profile |
| P.A.U.S.E | the page, back, then Profile |
| Settings | the page, back, then Profile |
| Data and backup | the page, back, then Profile |

### P.A.U.S.E

| Action | Result |
| --- | --- |
| Five letters | their steps |
| Example situation | the example text changes |
| Write, Next four times, Previous | the text is still there |
| Finish and read the note | the entry, then Earlier notes, then the entry |
| Finish without writing, Start again | first step |

### Settings

| Action | Result |
| --- | --- |
| App language, the other language | reloads in that language, then back again |
| Theme Match device | dark |
| Theme Day | light |
| Theme Night | dark |
| Threshold 50% | at least 4 done |
| Threshold 60% | at least 5 done |
| Threshold 80% | at least 6 done |
| Threshold 100% | at least 7 done |
| Threshold 70% | at least 5 done |
| Reminder checked | a time appears, and a new time survives a reload |
| Time cleared | a message |
| Reminder unchecked | the time disappears |
| Back link | Profile |

### Data and backup

| Action | Result |
| --- | --- |
| Download backup | a file with 10 tables, and the time is noted |
| A wrong file | the reason, and nothing changes |
| A correct file | a table for comparison, Cancel, then gone |
| Download current data | a file |
| Replace all data: Cancel | unchanged. Yes: a message that the data is restored |
| Ask for permanent storage | the browser's answer appears |
| Delete all data: Cancel, a wrong word | a message |
| DELETE typed | onboarding, and nothing is left |

### Special situations

| Action | Result |
| --- | --- |
| Unknown page, Back to Home | works |
| Main script missing | an explanation, Reload, then the app opens |
| Storage blocked | an explanation, Technical details open, Reload reloads |
| New version, Later | the message disappears and the app keeps running |
| New version, Reload | the page reloads |

## Antislop gate

Bento cards, Lucide icons, and these three fonts are things that antislop usually flags. The specification asks for all of them, so they stay.

### Required

| Rule | Result | Evidence |
| --- | --- | --- |
| R-02 em dash | Pass | None in 158 files (`src`, `e2e`, `docs`, `public`, README, `index.html`) |
| R-03 phones | Pass | 15 addresses at 320, 360, 430, 768, 1024, and 1440 pixels, two themes, two languages: no sideways scrolling, no table wider than its card, no choice cut off. In each language 246 controls were measured at 360 pixels and 262 at 1280 pixels, and all are at least 44 pixels in size |
| R-17 numbers | Pass | All are calculated from records. Without records there is an explanation, not a zero |
| R-18 testimonials | Pass | None |
| R-23 assets | Pass | The app icon is asked for in section 9 of the specification. Its moon shape was designed for this project and may be replaced. The files are in `public/` |
| R-24 menu | Pass | Six items, and each opens a real page |
| R-25 contrast | Pass | 18 pages, two themes, two widths, two languages: no text is below the limit. The lowest is 3.46, for the P.A.U.S.E letters at 48 and 72 pixels, where the limit is 3 |
| R-26 dead controls | Pass | None. See the click log |
| R-27 states | Pass | Every page with data has an empty, a loading, and an error state. Blocked storage and a missing script are explained too |
| R-28 FAQ | Pass | None |
| R-32 keyboard | Pass | Tab was pressed through every page, and the focus ring is always visible. Escape closes a dialog, and focus returns to the button that opened it |
| R-33 patch scripts | Pass | None. The interface is written directly in `src/` |
| R-34 themes | Pass | Night and Day were both clicked through, measured for contrast, and looked at |
| R-35 run and clicked | Pass | 1,102 steps in ten rounds, two of them on the final build. 0 failed, 0 console messages |
| R-36 claims | Pass | No claims about security, compliance, or speed |
| R-37 design direction | Pass | From section 5 of the specification. The design reading is in [ARCHITECTURE.md](ARCHITECTURE.md#design) |
| R-38 real content | Pass | All 12 weeks are written in full, in both languages. There is no TODO and no sample text |
| R-39 semantics | Pass | Names of controls, labels, heading order, ids, cursors, and the page language were checked on every page. Movement stops when the device asks for it |
| R-40 media | Pass | No images, videos, iframes, or third-party scripts. Speed was not measured, so nothing is claimed about it |

### Techniques that need a reason

| Rule | Result | Evidence |
| --- | --- | --- |
| R-01 gradients | Pass | None |
| R-04 icons | Pass | Section 4 of the specification asks for Lucide. The icons are in the menu and on action buttons, not on cards as decoration |
| R-06 fonts | Pass | Section 5 of the specification sets the three fonts. Mono is only for numbers. There are no widely spaced capital labels |
| R-07 background patterns | Pass | None |
| R-08 arrows | Pass | One, on the back link, and it does mean back |
| R-09 badges | Pass | None |
| R-10 glass | Pass | No blur effects |
| R-12 shadows | Pass | Only on things that float: dialogs, toasts, the update message, chart tooltips |
| R-13 glow | Pass | None |
| R-14 cards | Pass | The card sizes on Home follow how often their content is used |
| R-19 movement | Pass | One movement: the moon on Home grows to its value in 0.9 seconds. Charts do not move |
| R-22 illustrations | Pass | None. The moon is data |

### Alive, not just clean

| Rule | Result | Evidence |
| --- | --- | --- |
| Dials | Pass | ENERGY 1, RHYTHM 2, MOTION 1, written down before building |
| True to the dials | Pass | Calm, with the layout of each page following its content, and one movement |
| Focal point | Pass | Home: the large moon. Other pages: the title, then the main content |
| Empty space | Pass | There is more space between sections than inside them |
| Accent | Pass | One blue for actions and focus |
| Motif | Pass | The phase of the moon, whose lit part equals the share that is done |
| Design reading | Pass | A night almanac for one person's daily practice |

### Craft and consistency

| Rule | Result | Evidence |
| --- | --- | --- |
| C-1 intent | Pass | Every major decision has a written reason in ARCHITECTURE.md |
| C-2 function | Pass | Every control works |
| C-3 content | Pass | No section is there only to fill a template |
| C-4 resilience | Pass | Tested empty, full, with errors, offline, in two themes and two languages, at six widths, and without a mouse |
| C-5 evidence | Pass | No invented numbers or claims |
| R-05 layout | Pass | Section 5 of the specification asks for bento cards, and only Home uses them. Other pages are lists, calendars, forms, and reading pages |
| R-11 radius | Pass | 16 pixels for cards, 10 pixels for controls |
| R-15 buttons | Pass | They name their action, for example "Set up my program" and "Download backup" |
| R-16 sales words | Pass | None |
| R-20 identity | Pass | A moon lying on its back, as it does in the equatorial sky, filled with the user's own data |
| R-21 dark theme | Pass | Night is the default because it is the identity of the product and people reflect before they sleep. Day and Match device are available |
| R-29 colors | Pass | Night blue, silver, one blue accent, and red for deleting and errors |
| R-30 imitation | Pass | It does not copy another product |
| R-31 reasons | Pass | Written in the Design section of ARCHITECTURE.md |
