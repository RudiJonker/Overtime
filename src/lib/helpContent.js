// User guide shown on the Help screen.
// Each section: title, icon, intro, and flows. A flow has a path (the taps in order),
// numbered steps and optional tips.

export const HELP_SECTIONS = [
  {
    id: 'start',
    title: 'Getting started',
    icon: 'rocket-launch-outline',
    intro: 'The first time you open the app it asks for a few details. They appear at the top of your reports.',
    flows: [
      {
        title: 'First-time setup',
        path: ['Open app', 'Your details', 'Normal working hours', 'Get started'],
        steps: [
          'Type your full name, phone, email and company name.',
          'Tap Start and End to set your normal working hours (Monday to Friday).',
          'Choose your unpaid lunch break.',
          'Optional: enter an estimate of overtime you worked before using the app.',
          'Tap Get started.',
        ],
        tips: ['You can change all of this later in Settings.'],
      },
    ],
  },
  {
    id: 'daily',
    title: 'Logging your hours each day',
    icon: 'clock-check-outline',
    intro: 'Most days take two taps: one when you arrive and one when you leave.',
    flows: [
      {
        title: 'Arriving at work',
        path: ['Today', 'Clock in'],
        steps: ['Open the app on the Today tab.', 'Tap the green Clock in button. The current time is saved as your start time.'],
      },
      {
        title: 'Leaving work',
        path: ['Today', 'Clock out'],
        steps: ['Open the app.', 'Tap the orange Clock out button. The current time is saved as your end time.', 'Your overtime for the day appears below.'],
      },
      {
        title: 'Example: entering overtime hours by hand',
        path: ['Today', 'Start', 'Pick time', 'OK', 'End', 'Pick time', 'OK'],
        steps: [
          'On the Today tab, tap the Start box.',
          'Pick the time you started (for example 07:00) and tap OK.',
          'Tap the End box, pick the time you left (for example 18:30) and tap OK.',
          'Done: it saves as soon as you tap OK. There is no separate Save button for a day.',
        ],
        tips: ['In the time picker, tap the keyboard icon to type the time instead of using the clock.'],
      },
      {
        title: 'Break and notes',
        path: ['Today', 'Unpaid break', 'Notes'],
        steps: [
          'Tap the break you actually took (None, 15, 30, 45 or 60 minutes).',
          'Under Notes, write why you stayed late, or tap a quick note such as "Trucks offloading".',
        ],
        tips: ['Notes appear on your PDF reports and help explain busy periods.'],
      },
    ],
  },
  {
    id: 'forgot',
    title: 'Forgot to clock in or out',
    icon: 'clock-alert-outline',
    intro: 'You can fill in or correct the times for any day, today or in the past.',
    flows: [
      {
        title: 'Forgot today',
        path: ['Today', 'Start (or End)', 'Pick time', 'OK'],
        steps: ['On the Today tab, tap Start (or End).', 'Pick the correct time and tap OK.'],
      },
      {
        title: 'Forgot an earlier day',
        path: ['Calendar', 'View & edit', 'Tap the day', 'Start / End', 'OK'],
        steps: [
          'Open the Calendar tab.',
          'Use the arrows (or Jump to a date) to find the day, and tap it.',
          'Tap Start and pick the time, then tap End and pick the time.',
        ],
      },
      {
        title: 'Remove a day logged by mistake',
        path: ['Today or Calendar', 'Tap the day', 'Clear this day', 'Clear'],
        steps: ['Open the day.', 'Scroll down and tap Clear this day, then confirm.'],
      },
    ],
  },
  {
    id: 'weekend',
    title: 'Weekends and public holidays',
    icon: 'calendar-star',
    intro: 'Every hour you work on a Saturday, Sunday or public holiday counts as overtime. These are added up separately from weekday overtime.',
    flows: [
      {
        title: 'Working on a Saturday',
        path: ['Today', 'Clock in', 'Clock out'],
        steps: ['Log the day exactly as you would on a weekday.', 'The app sees that it is a Saturday and counts all the hours as weekend overtime.'],
      },
      {
        title: 'A public holiday that is not marked',
        path: ['Calendar', 'Tap the day', 'Public holiday switch'],
        steps: [
          'South African public holidays are marked automatically (orange dot on the calendar).',
          'For a once-off holiday, such as an election day, open the day and turn on Public holiday.',
        ],
      },
    ],
  },
  {
    id: 'timeoff',
    title: 'Time off',
    icon: 'beach',
    intro:
      'Record days or hours you are not at work. Time off in lieu is taken from your overtime balance. Leave, sick days and other time off only mean no hours are expected that day.',
    flows: [
      {
        title: 'Example: taking a day off in lieu',
        path: ['Time off', 'Add time off', 'Time off in lieu', 'Full day(s)', 'From / To', 'Save'],
        steps: [
          'Open the Time off tab and tap Add time off.',
          'Choose the type: Time off in lieu.',
          'Choose Full day(s), then pick the From and To dates.',
          'Add a note if you like (for example "Approved by manager").',
          'Tap Save.',
        ],
        tips: ['Weekends and public holidays inside the dates are not counted.'],
      },
      {
        title: 'Leaving a few hours early',
        path: ['Time off', 'Add time off', 'Type', 'Part of a day', 'Date', 'Hours off', 'Save'],
        steps: ['Choose the type and tap Part of a day.', 'Pick the date and how many hours you were off.', 'Tap Save.'],
        tips: ['Log the hours you did work on that day as usual. The time off stops it showing as a short day.'],
      },
      {
        title: 'Change or delete time off',
        path: ['Time off', 'Tap the entry', 'Save (or Delete)'],
        steps: ['Tap the entry in the list.', 'Make your changes and tap Save, or tap Delete.'],
      },
    ],
  },
  {
    id: 'totals',
    title: 'Understanding your totals',
    icon: 'calculator-variant-outline',
    intro: 'Your totals are on the Today tab (scroll down), and on the Calendar and Reports tabs.',
    flows: [
      {
        title: 'What each number means',
        path: ['Today', 'Overtime summary', 'Week / Month / Year / All'],
        steps: [
          'Weekdays: time worked beyond your normal hours, Monday to Friday. A short day counts as negative.',
          'Weekends & PH: all time worked on Saturdays, Sundays and public holidays.',
          'Total overtime: weekdays and weekends together.',
          'Lieu taken: time off in lieu you have already taken back.',
          'Balance: total overtime minus lieu taken. This is the time you are still owed.',
        ],
        tips: ['Tap Week, Month, Year or All to change the period. Only All includes overtime brought forward.'],
      },
    ],
  },
  {
    id: 'calendar',
    title: 'Calendar and selected days',
    icon: 'calendar-month-outline',
    intro: 'The calendar shows every logged day with its overtime. Blue is a weekday, orange a weekend or public holiday, and purple time off.',
    flows: [
      {
        title: 'Add up only certain days',
        path: ['Calendar', 'Select days', 'Tap the days', 'Totals appear'],
        steps: [
          'Open the Calendar tab and tap Select days.',
          'Tap each day you want. You can move to other months and keep selecting.',
          'The totals for just those days appear below the calendar.',
          'Tap Share PDF to send a report of the selected days, or Clear to start again.',
        ],
      },
    ],
  },
  {
    id: 'reports',
    title: 'Reports (PDF)',
    icon: 'file-pdf-box',
    intro: 'Create a professional PDF of your hours for any period, with your details, totals, each day and your notes.',
    flows: [
      {
        title: 'Example: send last month\'s report on WhatsApp or email',
        path: ['Reports', 'Last month', 'Share PDF', 'WhatsApp / Gmail'],
        steps: [
          'Open the Reports tab.',
          'Tap a period (for example Last month), or pick your own From and To dates.',
          'Check the preview.',
          'Tap Share PDF and choose WhatsApp, Gmail, Drive or another app.',
        ],
      },
      {
        title: 'Keep a copy on the phone',
        path: ['Reports', 'Save / Print', 'Save as PDF', 'Download'],
        steps: ['Tap Save / Print.', 'At the top, choose Save as PDF as the printer.', 'Tap the download button and choose where to save it.'],
      },
      {
        title: 'Include overtime from before the app',
        path: ['Reports', 'Include brought forward', 'Share PDF'],
        steps: ['If you entered overtime brought forward, turn on Include brought forward. It is on automatically for All time.'],
      },
    ],
  },
  {
    id: 'broughtforward',
    title: 'Overtime brought forward',
    icon: 'history',
    intro:
      'Overtime you worked before you started using the app, for example from handwritten notes. Start with an estimate and correct it whenever you like.',
    flows: [
      {
        title: 'Enter or correct brought-forward hours',
        path: ['Settings', 'Brought forward', 'Hours / Days', 'Amounts', 'Covers overtime up to', 'Save brought forward'],
        steps: [
          'Open Settings and scroll to Brought forward.',
          'Choose Hours or Days (1 day = your normal working day).',
          'Enter weekday overtime, weekend and public holiday overtime, and any time off in lieu already taken.',
          'Set the date it covers up to, and add a note if you like.',
          'Tap Save brought forward.',
        ],
      },
    ],
  },
  {
    id: 'reminder',
    title: 'Clock-out reminder',
    icon: 'bell-ring-outline',
    intro: "If you clocked in but haven't clocked out by a set time, your phone gives you a notification with a sound.",
    flows: [
      {
        title: 'Turn on the reminder',
        path: ['Settings', 'Clock-out reminder', 'Allow', 'Remind me at', 'OK'],
        steps: [
          'Open Settings and turn on Clock-out reminder.',
          'When the phone asks, tap Allow so the app can send notifications.',
          'Tap Remind me at and pick a time, for example 18:30.',
        ],
        tips: [
          'The reminder can arrive a minute or two after the set time. Android groups notifications to save battery.',
          'If reminders do not arrive at all, open the phone Settings > Apps > Overtime Log > Battery and allow background activity (or choose "Unrestricted").',
        ],
      },
    ],
  },
  {
    id: 'backup',
    title: 'Backup and new phones',
    icon: 'cloud-upload-outline',
    intro: 'Your records are kept only on this phone. If the phone is lost or the app is removed, they are gone, so save a backup now and then.',
    flows: [
      {
        title: 'Save a backup',
        path: ['Settings', 'Save a backup', 'Drive / Gmail'],
        steps: ['Open Settings and tap Save a backup.', 'Save the file to Google Drive, or email it to yourself.'],
        tips: ['Once a month is a good habit.'],
      },
      {
        title: 'Restore on a new phone',
        path: ['Settings', 'Restore from backup', 'Choose the file', 'Restore'],
        steps: ['Install the app on the new phone.', 'Open Settings, tap Restore from backup and choose your backup file.', 'Tap Restore. Everything in the app is replaced by the backup.'],
      },
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: 'cog-outline',
    intro: 'Change your details, normal hours and other options at any time.',
    flows: [
      {
        title: 'Change your normal working hours',
        path: ['Settings', 'Normal working hours', 'Start / End', 'OK'],
        steps: [
          'Tap Start or End next to a day and pick the time.',
          'Turn a day off with the switch next to it.',
          'Tap Copy Monday to all weekdays to use Monday\'s hours for every weekday.',
        ],
        tips: ['Changes are saved immediately. For your details, tap Save details.'],
      },
    ],
  },
];

export const HELP_FAQ = [
  {
    q: 'Do I need to tap Save after entering times?',
    a: 'No. Start and end times, breaks, notes and the public holiday switch save as soon as you change them. Time off, your details and brought forward have their own Save button.',
  },
  {
    q: 'Why is my overtime negative for a day?',
    a: 'You worked fewer hours than your normal day, for example you left early. If that was approved time off, add it under Time off and the day will no longer count as short.',
  },
  {
    q: 'I worked past midnight. What do I do?',
    a: 'Enter the end time as normal, for example 01:30. When the end time is earlier than the start time, the app counts it as the next morning.',
  },
  {
    q: 'If I change my normal hours, what happens to old days?',
    a: 'All days are recalculated using your current normal hours. If your hours really changed, keep a PDF report of the period before the change.',
  },
  {
    q: 'Is my information sent anywhere?',
    a: 'No. Everything stays on your phone. Information only leaves the phone when you share a report or backup yourself.',
  },
  {
    q: 'What if the app is deleted or I get a new phone?',
    a: 'Your records are only on the phone, so keep a recent backup (Settings > Save a backup). On the new phone, use Restore from backup.',
  },
];
