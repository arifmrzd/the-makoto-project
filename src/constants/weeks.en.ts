import type { WeekContent } from './weeks'

/** The same weeks as `WEEKS`, with the same number of daily and weekly tasks in the same order. */
export const WEEKS_EN: WeekContent[] = [
  {
    number: 1,
    title: 'Naming your emotions',
    description:
      'Many people say "I am fine" before they have checked. This week you stop for a moment and name what is really there.',
    objective: 'Name the emotion you are feeling with a specific word, along with the signs in your body that come with it.',
    guidance: [
      'Use a more precise word than "annoyed" or "happy". Disappointed, offended, relieved, anxious, and proud are different emotions, and each asks for a different response.',
      'Pay attention to your body. A tight jaw, short breath, or raised shoulders often show up before the thought does.',
      'Your only job is to write it down. An unpleasant emotion does not have to be fixed right away, and it does not have to be hidden.',
    ],
    dailyTasks: ['Write down one emotion and what set it off', 'Check in with your body for one minute'],
    weeklyTasks: [
      'List the 10 emotion words you feel most often',
      'Tell someone you trust honestly about one feeling',
    ],
    successCriteria: [
      'You have written down emotions on at least 5 days.',
      'You can name an emotion without judging it as good or bad right away.',
      'You recognize at least one sign in your body that comes with tension.',
    ],
    reflectionPrompt: 'Which emotion came up most often this week, and when does it usually arrive?',
  },
  {
    number: 2,
    title: 'Reading your reaction patterns',
    description:
      'Reactions that feel spontaneous usually follow a pattern. This week you trace the order: event, thought, feeling, then action.',
    objective: 'Recognize two of your own reaction patterns and the triggers that set them off most often.',
    guidance: [
      'After something upsets you, write four lines: what happened, what you thought, what you felt, and what you did.',
      'Separate fact from interpretation. "They replied with one word" is a fact. "They are angry with me" is an interpretation.',
      'Look for what repeats, not for who is to blame. A pattern you can see is easier to change.',
    ],
    dailyTasks: [
      'Write down one event in four lines: event, thought, feeling, action',
      'Take three breaths before answering a message that upsets you',
    ],
    weeklyTasks: [
      'Mark two triggers that came up more than once',
      'Go through the P.A.U.S.E guide for one real event',
    ],
    successCriteria: [
      'You can name your two main triggers.',
      'At least once, you chose a different response from your usual one.',
      'You can tell fact from interpretation in your notes.',
    ],
    reflectionPrompt: 'In which situations do you react fastest, and what are you really protecting?',
  },
  {
    number: 3,
    title: 'At ease alone, away from screens',
    description:
      'Being alone is not the same as being lonely. This week you practice enjoying time on your own and cut back on what steals your attention.',
    objective: 'Have planned quiet time every day and cut one main source of distraction.',
    guidance: [
      'Start with 15 minutes. A walk, a cup of tea, or a seat outside is enough, as long as your phone stays behind.',
      'Feeling restless in the first few minutes is normal. Notice it, then let it pass.',
      'Keep your relationships going. Time alone makes you more present when you meet people, so do not use it to avoid them.',
    ],
    dailyTasks: ['Spend 15 minutes alone without a screen', 'Put your phone away 30 minutes before sleep'],
    weeklyTasks: [
      'Turn off notifications from the app that interrupts you most',
      'Spend an hour with someone without looking at your phone',
    ],
    successCriteria: [
      'You had quiet time on at least 5 days.',
      'One source of distraction has really gone down.',
      'You stayed in touch with the people close to you all week.',
    ],
    reflectionPrompt: 'What comes to mind when there is no screen? What do you want to keep from this week?',
  },
  {
    number: 4,
    title: 'Speak calmly, listen to the end',
    description:
      'Conversations break down from haste more often than from bad intent. This week you slow down when you speak and give people your full attention.',
    objective: 'Say what you mean in clear sentences and listen without interrupting.',
    guidance: [
      'Talk about yourself instead of accusing. "I get overwhelmed when tasks come at the last minute" is easier to hear than "You always do this at the last minute".',
      'Before you answer, repeat the core of what the other person said in your own words. If you got it wrong, they will correct you.',
      'You may sound firm or sad. You are practicing choosing your words consciously, not hiding your feelings.',
    ],
    dailyTasks: [
      'Listen to one person to the end without interrupting',
      'Sum up what the other person said before you respond',
    ],
    weeklyTasks: [
      'Say one thing you have been putting off, using "I" sentences',
      'Ask someone close to you: what is it like to talk with me?',
    ],
    successCriteria: [
      'You summed up what others said in at least 5 conversations.',
      'You have said one thing you had been putting off.',
      'You got direct feedback on how you communicate.',
    ],
    reflectionPrompt: 'Which conversation went better than usual? What did you do differently?',
  },
  {
    number: 5,
    title: 'Criticism and disagreement',
    description:
      'Criticism feels like an attack because it touches something we care about. This week you take what is useful in it and stay respectful when you disagree.',
    objective: 'Answer criticism with a question, and disagree without belittling anyone.',
    guidance: [
      'When you are criticized, ask one question before you defend yourself. "Which part bothers you most?" gives you time and information.',
      'Feeling hurt after criticism is normal. Acknowledge that first, then sort through it: take what is true and let go of what is not.',
      'When you disagree, first name the part of their view that you understand. Then give your own view and the reason for it.',
    ],
    dailyTasks: [
      'Find one thing that makes sense in a view you disagree with',
      'Ask one question before arguing back or defending yourself',
    ],
    weeklyTasks: ['Ask someone you respect for honest criticism', 'State one disagreement openly and politely'],
    successCriteria: [
      'You took one piece of criticism without striking back or disappearing.',
      'You stated one disagreement without belittling the person.',
      'You can name one change that came from feedback.',
    ],
    reflectionPrompt: 'Which criticism still bothers you? Which part is true, and which part can you let go?',
  },
  {
    number: 6,
    title: 'Setting boundaries',
    description:
      'Boundaries tell other people how to treat you well. This week you find out what yours are and say them out loud.',
    objective: 'State a personal boundary in a short, clear, and polite sentence.',
    guidance: [
      'Feeling tired, annoyed, or pressured again and again usually marks a boundary you have not said yet.',
      'The sentence can be short: "I cannot do tonight. Tomorrow afternoon I can help for an hour." You do not need a long explanation.',
      'Boundaries go both ways. Accept a no from other people as well, without making them feel guilty.',
    ],
    dailyTasks: [
      'Write down one moment when you said yes but meant no, or the other way around',
      'Stop working or studying at the time you set',
    ],
    weeklyTasks: [
      'Write down three boundaries that matter to you: time, energy, and privacy',
      'State one boundary to someone who needs to know it',
    ],
    successCriteria: [
      'Three boundaries are written down.',
      'You have stated one boundary in person.',
      'You respected a boundary someone else set, without pushing.',
    ],
    reflectionPrompt: 'Which boundary is the hardest for you to say? What are you afraid will happen?',
  },
  {
    number: 7,
    title: 'Deciding for yourself',
    description:
      'Waiting until everyone approves means letting others decide for you. This week you choose consciously and stand by the result.',
    objective: 'Make decisions based on your values and enough information, then take responsibility for what follows.',
    guidance: [
      'Give small decisions a limit of two minutes. Save your energy for the ones that are hard to undo.',
      'For a big decision, write down three things: the options, the worst outcome you could still live with, and the value you want to protect.',
      'Asking for opinions is healthy. Listen, decide for yourself, and do not blame whoever advised you if it turns out badly.',
    ],
    dailyTasks: [
      'Make one small decision without asking for approval',
      'Write down the reason behind one choice you made today',
    ],
    weeklyTasks: [
      'Decide on one thing you have put off for more than two weeks',
      'Review one old decision: how did it turn out, and what did you learn?',
    ],
    successCriteria: [
      'You have made one decision you had been putting off.',
      'You can explain the reason for your decision in two sentences.',
      'You owned one poor result without blaming anyone else.',
    ],
    reflectionPrompt: 'Which decision felt most like your own this week? Why?',
  },
  {
    number: 8,
    title: 'Discipline you can repeat',
    description:
      'Discipline lasts when its size is realistic. This week you meet your responsibilities at a pace you are able to repeat.',
    objective: 'Finish your main responsibility every day and stay consistent on days that are far from ideal.',
    guidance: [
      'Pick one main responsibility every morning. Do it before anything easier.',
      'Have a minimum version ready. If the one-hour plan falls through, do ten minutes so the rhythm stays alive.',
      'One missed day erases nothing. Come back tomorrow, without punishing yourself and without doubling the load.',
    ],
    dailyTasks: [
      'Finish your main responsibility before any entertainment',
      'Write a three-line plan for tomorrow before sleep',
    ],
    weeklyTasks: [
      'Finish one piece of work that has been left hanging',
      'Write a minimum version of your two most important habits',
    ],
    successCriteria: [
      'You finished your main responsibility on at least 5 days.',
      'One piece of work that was left hanging is done.',
      'On a hard day, you did the minimum version instead of stopping altogether.',
    ],
    reflectionPrompt: 'What gets in the way of your plans most often, and which minimum version could you still do?',
  },
  {
    number: 9,
    title: 'Building one skill',
    description:
      'Healthy confidence grows from ability you have really trained. This week you choose one skill and practice it with a clear aim.',
    objective: 'Start practicing one skill with a small target you can measure.',
    guidance: [
      'Choose only one. A skill that is useful in your life right now is better than one that looks impressive.',
      'Practice the hard part separately, 25 minutes at a time. Repeating what you can already do feels good but rarely takes you further.',
      'Ask someone more skilled for feedback. Asking for help is part of learning on your own.',
    ],
    dailyTasks: ['Practice with a clear aim for 25 minutes', 'Write down one thing you understand better today'],
    weeklyTasks: [
      'Choose one skill and a measurable target for four weeks',
      'Show your practice to one person and ask for feedback',
    ],
    successCriteria: [
      'The skill and its target are written down.',
      'You practiced on at least 5 days.',
      'You got feedback once and know what to practice next.',
    ],
    reflectionPrompt: 'What small progress can you show this week? Which part is still hard?',
  },
  {
    number: 10,
    title: 'Steady on hard days',
    description:
      'Being steady means you can wobble and then come back. This week you tidy up the habits that support you and prepare a plan for difficult days.',
    objective: 'Have a chain of core habits and a recovery plan to use when emotions weigh on you.',
    guidance: [
      'Link the habits that already work. Attach a new one to an old one, such as writing your plan right after breakfast.',
      'Write your plan for hard days while you are calm: the early signs, one thing that settles your body, and one person you can contact.',
      'Crying, being angry, or asking for company does not undo your stability. If it feels heavy for weeks, talk to a psychologist or a doctor.',
    ],
    dailyTasks: [
      'Follow the same morning or evening routine',
      'Name the strongest emotion today and write down what you need',
    ],
    weeklyTasks: [
      'Write your plan for hard days in five lines',
      'Review all your habits: keep, shrink, or archive',
    ],
    successCriteria: [
      'You followed your routine on at least 5 days.',
      'Your plan for hard days is written down and easy to find.',
      'You recovered from one difficult moment without suppressing your feelings.',
    ],
    reflectionPrompt: 'When this week felt heavy, what really helped you come back?',
  },
  {
    number: 11,
    title: 'Being there for others',
    description:
      'Loyalty shows in small promises that are kept. This week you move first: you ask, you help, and you keep your word.',
    objective: 'Take the initiative in relationships that matter, with empathy and without ignoring your own boundaries.',
    guidance: [
      'Ask what is needed first. "Do you want me to listen, or to help you find a way out?" prevents many misunderstandings.',
      'Take the first step. Many relationships drift apart because both sides are waiting.',
      'Promise what you are able to keep. If things change, say so early.',
    ],
    dailyTasks: [
      'Ask one person how they are and listen to the answer',
      'Keep one small promise, including one to yourself',
    ],
    weeklyTasks: ['Contact someone you have not talked to for a long time', 'Help one person without being asked'],
    successCriteria: [
      'You started at least one conversation you had been waiting for.',
      'You kept your promises this week, or told people about the change.',
      'You helped without crossing your own boundaries.',
    ],
    reflectionPrompt: 'Who felt more heard this week because you were there? What did you learn from them?',
  },
  {
    number: 12,
    title: 'Seeing how far you have come',
    description:
      'The last week is for looking back honestly, celebrating what has grown, and choosing what to take with you.',
    objective: 'Assess your progress over 12 weeks with your own notes and make a plan for what comes next.',
    guidance: [
      'Reread your journal from the first week. Look for changes in the way you respond, however small.',
      'Compare your first and last assessments on the Analytics page. A lower score is useful too, because it can mean that you judge yourself more honestly.',
      'Choose three habits to continue. Three that last are more useful than ten you drop next month.',
    ],
    dailyTasks: [
      'Reread your notes from one week of the program',
      'Write down one change you notice in yourself',
    ],
    weeklyTasks: [
      'Take the assessment and compare it with your first one',
      'Write a one-page plan for the next three months',
    ],
    successCriteria: [
      'You can name three real changes, each with an example.',
      'You have taken the last assessment and compared it.',
      'You have chosen three habits to continue.',
    ],
    reflectionPrompt: 'How are you different today from who you were in the first week? What do you want to protect?',
  },
]
