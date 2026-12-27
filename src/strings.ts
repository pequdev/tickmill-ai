// src/strings.ts: every word the prototype shows or announces, in English, Polish and German. Accessible names
// come from here, never from the components. The assistant speaks in the first person, short sentences, numbers with units,
// no hype, no exclamation marks (experience-design.md § 6). Polish follows the site's register: the assistant
// ("asystent") in the masculine first person, short sentences, no semicolons (a dash connects instead). German says du,
// without semicolons or em dashes. The risk warning follows the regulator's wording, in the du form.
import type { Level, Locale, Screen } from './types';

type Fn<A extends unknown[]> = (...a: A) => string;

export interface Strings {
  concept: string;
  conceptDetail: string;
  statementLink: string;
  appName: string;
  frame: string;
  sections: string;
  tabs: Record<'control' | 'activity' | 'chat' | 'limits' | 'errors', string>;
  alertsCount: Fn<[number]>;
  screens: Record<Screen, string>;
  step: Fn<[number, number]>;
  back: string;
  next: string;
  close: string;
  ai: string;
  aiLabel: string;
  againstLabel: string;
  warningShort: Fn<[number]>;
  warningFull: Fn<[number]>;
  levels: Record<Level, string>;
  status: {
    level: Record<Level, string>;
    paused: string;
    off: string;
    hold: string;
    shadow: string;
  };
  goals: {
    question: string;
    hint: string;
    options: Record<'plan' | 'time' | 'learn', string>;
    required: string;
  };
  risk: {
    intro: string;
    experience: string;
    experienceOptions: Record<'none' | 'some' | 'regular', string>;
    leverage: string;
    leverageOptions: Record<'right' | 'wrong', string>;
    afford: Fn<[string]>;
    yes: string;
    no: string;
    required: string;
    notSuitable: string;
    suitable: string;
  };
  limits: {
    intro: string;
    money: string;
    budget: string;
    weeklyLoss: string;
    weeklyLossHint: string;
    perTrade: string;
    leverage: string;
    tradesPerDay: string;
    worstCase: Fn<[string]>;
    ruleTitle: string;
    whatWhen: string;
    instruments: string;
    direction: string;
    longOnly: string;
    both: string;
    hours: string;
    hoursValue: string;
    avoidNews: string;
    account: string;
    accountValue: string;
    saveSetup: string;
    save: string;
    savedNow: string;
    savedLater: Fn<[string]>;
    cancelChange: string;
    unchanged: string;
    invalid: string;
  };
  shadow: {
    intro: string;
    summary: Fn<[number, number, number, string]>;
    tooFew: string;
    results: string;
    trade: Fn<[number]>;
    doNothing: string;
    choose: string;
    options: Record<'watch' | 'suggest' | 'askFirst', string>;
    within: string;
    confirm: string;
    notSuitable: string;
  };
  control: {
    pause: string;
    resume: string;
    pausedNote: string;
    offTitle: string;
    offNote: string;
    holdNote: string;
    shadowTitle: string;
    shadowNote: string;
    pending: Fn<[string, string]>;
    open: string;
    level: string;
    levelHelp: Record<Level, string>;
    raiseWaits: string;
    pendingRaise: Fn<[string, string]>;
    cancelRaise: string;
    refused: Record<'suitability' | 'shadow-review' | 'paused' | 'off' | 'not-higher' | 'not-lower', string>;
    steppedDown: Record<'weekly-limit' | 'loss-streak', Fn<[string]>>;
    week: string;
    lossUsed: string;
    lossUsedValue: Fn<[string, string]>;
    tradesToday: string;
    tradesTodayValue: Fn<[number, number]>;
    result: string;
    doingNothing: string;
    position: string;
    positionValue: Fn<[string, string, string, string]>;
    manage: string;
    limitsTitle: string;
    perTradeWeek: string;
    change: string;
    pendingLimits: Fn<[string]>;
    revoke: string;
  };
  intent: {
    title: Record<'suggest' | 'askFirst' | 'withinLimits', string>;
    lot: Fn<[string, string]>;
    at: string;
    stopTarget: string;
    risk: string;
    riskValue: Fn<[string, string]>;
    weeklyLeft: string;
    weeklyLeftValue: Fn<[string, string]>;
    why: Fn<[string]>;
    against: string;
    countdown: Record<'suggest' | 'askFirst' | 'withinLimits', Fn<[string]>>;
    paused: string;
    pauseTimer: string;
    resumeTimer: string;
    extend: string;
    extendsLeft: Fn<[number]>;
    cancel: string;
    approve: Record<'suggest' | 'askFirst' | 'withinLimits', string>;
    notNow: string;
    announce: Fn<[string, string]>;
    announceLeft: Fn<[string]>;
    notification: Fn<[string, string]>;
  };
  replay: {
    title: Fn<[string]>;
    chart: Fn<[string, string]>;
    chartStop: Fn<[string]>;
    seen: Fn<[string]>;
    closeAbove: Fn<[string]>;
    volume: string;
    spread: string;
    spreadValue: Fn<[string]>;
    news: string;
    newsValue: Fn<[string]>;
    age: string;
    yes: string;
    filled: string;
    lotAt: Fn<[string]>;
    stopSet: string;
    checksAgain: string;
    checksPassed: Fn<[number]>;
    compare: string;
    compareNote: Fn<[string]>;
    manage: string;
  };
  position: {
    intro: string;
    opened: string;
    size: string;
    stop: string;
    target: string;
    moveStop: string;
    newStop: string;
    saveStop: string;
    stopMoved: Fn<[string]>;
    tooMuchRisk: Fn<[string, string]>;
    wrongSide: string;
    closeNow: string;
    closed: string;
    none: string;
  };
  loss: {
    title: string;
    closedAt: string;
    closedAtValue: Fn<[string]>;
    cause: string;
    causeValue: string;
    thisWeek: string;
    explain: Fn<[string, string]>;
    stepDown: Record<'weekly-limit' | 'loss-streak', Fn<[string]>>;
    noStep: string;
    margin: string;
    equity: string;
    openPositions: string;
    none: string;
    oneTrade: string;
    marginNote: Fn<[number]>;
    replay: string;
    narrow: string;
    keep: string;
    off: string;
  };
  revoke: {
    title: string;
    body: string;
    noPositions: string;
    keep: string;
    close: string;
    cancel: string;
  };
  errors: {
    empty: string;
    tooMuchRisk: { title: string; body: Fn<[string, string]>; keep: string; review: string };
    priceMoved: {
      title: string;
      planned: string;
      moved: string;
      movedValue: Fn<[number]>;
      result: string;
      resultValue: string;
    };
    recheck: { title: string; body: Fn<[string]> };
    stale: { title: string; body: Fn<[number]> };
    margin: {
      title: string;
      level: string;
      closeOut: string;
      sub: string;
      subValue: string;
      body: string;
      add: string;
      see: string;
    };
    lapsed: { title: string; body: Record<'unseen' | 'no-answer' | 'recheck' | 'expired-after-approval', string> };
    dismiss: string;
    checks: Record<string, string>;
  };
  activity: {
    empty: string;
    record: string;
    recordValue: Fn<[number, number, number, string, string]>;
    tooFew: string;
    items: {
      'saved-limits': string;
      level: Fn<[string]>;
      paused: string;
      resumed: string;
      revoked: string;
      intent: Fn<[string, string]>;
      filled: Fn<[string, string]>;
      closed: Fn<[string, string, string]>;
      'stop-moved': Fn<[string, string]>;
      'step-down': Fn<[string]>;
    };
    intentStatus: Record<string, string>;
    causes: Record<'stop' | 'target' | 'client' | 'revoke', string>;
  };
  chat: {
    intro: string;
    you: string;
    suggestions: string;
    ask: Record<'more-gold' | 'why' | 'pause' | 'free', string>;
    answer: {
      'more-gold': string;
      why: Fn<[string]>;
      whyNone: string;
      pause: string;
      free: string;
    };
    openLimits: string;
    pauseNow: string;
  };
  statement: {
    intro: string;
    target: string;
    targetBody: string;
    tested: string;
    testedBody: string;
    gaps: string;
    gapList: string[];
    contact: string;
    contactBody: string;
    prepared: string;
  };
  sim: {
    title: string;
    note: string;
    time: Fn<[string]>;
    endShadow: string;
    skipDay: string;
    breakout: string;
    bigTrade: string;
    dnd: string;
    openNotification: string;
    skipWindow: string;
    slippage: string;
    stale: string;
    fresh: string;
    stop: string;
    target: string;
    marginCall: string;
    restart: string;
    theme: string;
    themes: Record<'wireframe' | 'brand', string>;
  };
  live: Record<string, string>;
}

const en: Strings = {
  concept: 'Concept, not a Tickmill product.',
  conceptDetail: 'Simulated: no real accounts, quotes or orders. One example client; amounts are illustrative.',
  statementLink: 'Accessibility statement',
  appName: 'TM Mob trading assistant',
  frame: 'TM Mob trading assistant prototype',
  sections: 'Assistant sections',
  tabs: { control: 'Control', activity: 'Activity', chat: 'Chat', limits: 'Limits', errors: 'Alerts' },
  alertsCount: (n) => (n === 1 ? '1 alert' : `${n} alerts`),
  screens: {
    goals: 'What is the assistant for?',
    risk: 'Before I can suggest trades',
    limits: 'Your limits',
    shadow: 'Two weeks in shadow mode',
    control: 'Control centre',
    replay: 'Replay',
    position: 'Your position',
    activity: 'Activity',
    chat: 'Chat',
    errors: 'Needs you',
    statement: 'Accessibility statement',
  },
  step: (n, of) => `Step ${n} of ${of}`,
  back: 'Back',
  next: 'Continue',
  close: 'Close',
  ai: 'AI',
  aiLabel: 'Written by the assistant (AI)',
  againstLabel: 'Why I might be wrong:',
  warningShort: (p) => `${p}% of retail investor accounts lose money when trading CFDs with this provider.`,
  warningFull: (p) =>
    `CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. ${p}% of retail investor accounts lose money when trading CFDs with this provider. You should consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money.`,
  levels: { watch: 'Watch', suggest: 'Suggest', askFirst: 'Ask first', withinLimits: 'Within limits' },
  status: {
    level: { watch: 'Watching', suggest: 'Suggestions only', askFirst: 'Asks first', withinLimits: 'Within limits' },
    paused: 'Paused',
    off: 'Off',
    hold: 'On hold',
    shadow: 'Shadow mode',
  },
  goals: {
    question: 'What should the assistant help you with?',
    hint: 'Your answer shapes the suggestions, never the limits.',
    options: {
      plan: 'Run my own trading plan without watching the screen',
      time: 'Watch the market for my setups while I work',
      learn: 'Find out whether my rule works, before risking money',
    },
    required: 'Choose one to continue.',
  },
  risk: {
    intro:
      'Three questions check whether suggestions fit you (MiFID II suitability). The answers stay in your account.',
    experience: 'How often have you traded CFDs or forex in the last 12 months?',
    experienceOptions: { none: 'Not at all', some: 'A few times', regular: 'Every month' },
    leverage: 'With 1:10 leverage, a 1% move against you costs about…',
    leverageOptions: { right: '10% of the money in the trade', wrong: '1% of the money in the trade' },
    afford: (b) => `Could you lose the whole ${b} budget without it changing how you live?`,
    yes: 'Yes',
    no: 'No',
    required: 'Answer all three to continue.',
    notSuitable:
      'From your answers, I can watch the market for you, but I can’t suggest trades. You can take the questions again in 30 days.',
    suitable: 'Suggestions fit your answers. Next, the limits.',
  },
  limits: {
    intro: 'I trade only inside the limits you set here. Chat can’t change them; only this screen can.',
    money: 'Money I can use',
    budget: 'Budget set aside',
    weeklyLoss: 'Weekly loss limit, €',
    weeklyLossHint: 'Stops new trades. A price gap can take a week past it.',
    perTrade: 'Most I can risk per trade, €',
    leverage: 'Leverage cap',
    tradesPerDay: 'Trades per day, at most',
    worstCase: (v) => `Worst case in a gap: about ${v} in a week, with two trades open.`,
    ruleTitle: 'Your rule',
    whatWhen: 'What and when',
    instruments: 'Instruments',
    direction: 'Direction',
    longOnly: 'Buy only',
    both: 'Buy and sell',
    hours: 'Hours',
    hoursValue: 'Mon–Fri 08:00–20:00 CET',
    avoidNews: 'Don’t start trades in the hour before high-impact news',
    account: 'Account',
    accountValue: 'Assistant sub-account, its own margin',
    saveSetup: 'Save limits and start in shadow mode',
    save: 'Save changes',
    savedNow: 'Saved. Tighter limits apply now.',
    savedLater: (when) => `Looser limits take effect at ${when} tomorrow. You can cancel until then.`,
    cancelChange: 'Cancel the change',
    unchanged: 'Nothing changed.',
    invalid: 'Enter a number above zero.',
  },
  shadow: {
    intro: 'For two weeks I only watched and noted what your rule would have done, including the losses.',
    summary: (n, w, l, net) =>
      `In 2 weeks your rule fired ${n} times: ${w} would have won, ${l} lost, ${net} after costs.`,
    tooFew: 'That’s too few trades to tell skill from luck; the range of outcomes is wide.',
    results: 'What each trade would have done, after costs',
    trade: (n) => `Trade ${n}`,
    doNothing: 'Doing nothing',
    choose: 'What should I do from now on?',
    options: {
      watch: 'Keep watching only',
      suggest: 'Suggest trades; I place them',
      askFirst: 'Ask me before each trade',
    },
    within:
      'Trading without asking, within your limits, can be switched on later in the control centre. It waits 24 hours.',
    confirm: 'Confirm',
    notSuitable: 'Not available: your suitability answers allow watching only.',
  },
  control: {
    pause: 'Pause now',
    resume: 'Resume',
    pausedNote: 'Paused. No new trades. Open positions keep their stops.',
    offTitle: 'Access revoked',
    offNote: 'I can’t trade on your account any more. To start again, set up the assistant anew.',
    holdNote: 'I’ve stopped new trades: prices haven’t updated for 40 seconds. Open positions keep their stops.',
    shadowTitle: 'Shadow mode',
    shadowNote:
      'For the next 2 weeks I’ll only note what I would do. No trades. You’ll see the results, losses included.',
    pending: (sym, left) => `I plan to buy ${sym}. ${left} left.`,
    open: 'Open',
    level: 'How much I can do',
    levelHelp: {
      watch: 'I watch and report. No proposals.',
      suggest: 'I propose trades; you place them.',
      askFirst: 'I prepare each trade; it goes only after your tap.',
      withinLimits: 'I trade inside your limits after a 2-minute notice you’ve seen.',
    },
    raiseWaits: 'Raising to Within limits waits 24 hours. Lowering is immediate.',
    pendingRaise: (level, when) => `${level} from ${when} tomorrow.`,
    cancelRaise: 'Cancel',
    refused: {
      suitability: 'Your suitability answers allow watching only.',
      'shadow-review': 'Asking first comes after the shadow review.',
      paused: 'Resume first.',
      off: 'Access is revoked.',
      'not-higher': 'That isn’t higher.',
      'not-lower': 'That isn’t lower.',
    },
    steppedDown: {
      'weekly-limit': (l) => `The weekly loss limit was reached, so I moved to ${l}. You decide when to raise it.`,
      'loss-streak': (l) => `After 3 losses in a row I moved to ${l}. You decide when to raise it.`,
    },
    week: 'This week',
    lossUsed: 'Loss used',
    lossUsedValue: (u, of) => `${u} of ${of}`,
    tradesToday: 'Trades today',
    tradesTodayValue: (n, of) => `${n} of ${of}`,
    result: 'Result incl. fees',
    doingNothing: 'Doing nothing',
    position: 'Open position',
    positionValue: (sym, size, open, stop) => `${sym} ${size} lot from ${open}, stop ${stop}`,
    manage: 'Manage',
    limitsTitle: 'Limits',
    perTradeWeek: 'Per trade / week',
    change: 'Tighten or change',
    pendingLimits: (when) => `A looser limit takes effect at ${when} tomorrow.`,
    revoke: 'Revoke access',
  },
  intent: {
    title: { suggest: 'Suggestion: buy', askFirst: 'Shall I buy?', withinLimits: 'I plan to buy' },
    lot: (sym, size) => `${sym} · ${size} lot`,
    at: 'At about',
    stopTarget: 'Stop / target',
    risk: 'Risk',
    riskValue: (r, p) => `about ${r} · ${p} of budget`,
    weeklyLeft: 'Weekly loss left',
    weeklyLeftValue: (l, of) => `${l} of ${of}`,
    why: (lvl) => `Why: price closed above ${lvl} with rising volume. That’s your plan’s breakout rule.`,
    against: 'the ECB speaks at 14:30, and the last two breakouts this week reversed.',
    countdown: {
      suggest: (t) => `Place it yourself within ${t}, or it lapses.`,
      askFirst: (t) => `This lapses in ${t} if you don’t answer.`,
      withinLimits: (t) => `Placing in ${t} unless you cancel. If you don’t open this, it lapses.`,
    },
    paused: 'Timer paused. Nothing happens until you resume it.',
    pauseTimer: 'Pause the timer',
    resumeTimer: 'Resume the timer',
    extend: 'One more minute',
    extendsLeft: (n) => (n === 1 ? '1 extension left' : `${n} extensions left`),
    cancel: 'Cancel',
    approve: { suggest: 'Place it myself', askFirst: 'Approve', withinLimits: 'Approve now' },
    notNow: 'Not now',
    announce: (sym, t) => `I plan to buy ${sym}. ${t} to decide.`,
    announceLeft: (t) => `${t} left to decide.`,
    notification: (sym, t) => `Assistant: I plan to buy ${sym}, ${t} left`,
  },
  replay: {
    title: (sym) => `I bought ${sym}`,
    chart: (lvl, stop) => `Price crossing the breakout level ${lvl}, above the stop at ${stop}`,
    chartStop: (stop) => `stop ${stop}`,
    seen: (t) => `What I saw at ${t} (saved, unchanged)`,
    closeAbove: (lvl) => `Close above ${lvl}`,
    volume: 'Volume vs 20-bar average',
    spread: 'Spread at fill',
    spreadValue: (n) => `${n} pip`,
    news: 'News in the next 4 h',
    newsValue: (at) => `ECB ${at}`,
    age: 'Price data age',
    yes: 'yes',
    filled: 'Filled',
    lotAt: (size) => `${size} lot at`,
    stopSet: 'Stop set',
    checksAgain: 'Limits checked again at execution',
    checksPassed: (n) => `${n} of ${n} passed`,
    compare: 'Compare with doing nothing',
    compareNote: (v) => `Doing nothing: ${v}. Every result I show sits next to this line.`,
    manage: 'Manage the position',
  },
  position: {
    intro: 'I opened this position. You can change the stop or close it at any time; I won’t reopen it.',
    opened: 'Opened at',
    size: 'Size',
    stop: 'Stop',
    target: 'Target',
    moveStop: 'Move the stop',
    newStop: 'New stop price',
    saveStop: 'Move stop',
    stopMoved: (s) => `Stop moved to ${s}.`,
    tooMuchRisk: (r, l) => `That stop would risk ${r}. Your per-trade limit is ${l}.`,
    wrongSide: 'A stop for a buy goes below the opening price.',
    closeNow: 'Close now',
    closed: 'Position closed.',
    none: 'No open position.',
  },
  loss: {
    title: 'Stopped out',
    closedAt: 'Closed at',
    closedAtValue: (p) => `${p} (your stop)`,
    cause: 'Cause',
    causeValue: 'reversal after the ECB, 14:31',
    thisWeek: 'This week',
    explain: (extra, planned) =>
      `That’s ${extra} more than the ${planned} I planned: the entry filled 1 pip higher. Your breakout rule fired as set; the price reversed after the ECB.`,
    stepDown: {
      'loss-streak': (l) => `Third loss in a row, so I’ve switched to ${l} until you decide.`,
      'weekly-limit': (l) => `You’ve reached your weekly loss limit, so I’ve switched to ${l} until you review.`,
    },
    noStep: 'Your level stays as it is.',
    margin: 'Margin in my sub-account',
    equity: 'Equity now',
    openPositions: 'Open positions',
    none: 'none',
    oneTrade: 'One trade at most uses',
    marginNote: (p) =>
      `Close-out starts at ${p}% margin level. With your limits I can’t get near it; your main account is separate.`,
    replay: 'See the replay',
    narrow: 'Narrow limits',
    keep: 'Keep this level',
    off: 'Turn off',
  },
  revoke: {
    title: 'Revoke access?',
    body: 'I’ll stop at once and can’t trade on your account any more. What should happen to your open position?',
    noPositions: 'I’ll stop at once and can’t trade on your account any more. You have no open positions.',
    keep: 'Revoke, keep the position',
    close: 'Revoke and close it',
    cancel: 'Don’t revoke',
  },
  errors: {
    empty: 'Nothing needs you.',
    tooMuchRisk: {
      title: 'I didn’t take this trade',
      body: (r, l) => `It needed ${r} of risk and your per-trade limit is ${l}. Nothing changed in your account.`,
      keep: 'Keep limit',
      review: 'Review limits',
    },
    priceMoved: {
      title: 'Your order wasn’t filled',
      planned: 'Planned',
      moved: 'Price moved',
      movedValue: (p) => `${p} pips before it reached the market`,
      result: 'Result',
      resultValue: 'no position opened, not retried',
    },
    recheck: {
      title: 'I let this trade lapse',
      body: (c) => `Something changed before execution: ${c}. Nothing was placed.`,
    },
    stale: {
      title: 'Prices stopped updating',
      body: (s) =>
        `I’ve paused new trades: prices haven’t updated for ${s} seconds. Your open positions keep their stops.`,
    },
    margin: {
      title: 'Margin call in your main account',
      level: 'Margin level',
      closeOut: 'Close-out starts at',
      sub: 'My sub-account',
      subValue: 'not affected',
      body: 'These are your own positions, so I won’t touch them. You can add funds or close a position.',
      add: 'Add funds',
      see: 'See positions',
    },
    lapsed: {
      title: 'The trade lapsed',
      body: {
        unseen: 'You didn’t open the notice before the window ended, so nothing was placed. Silence is never a yes.',
        'no-answer': 'No answer before the window ended, so nothing was placed.',
        recheck: 'Something changed before execution, so nothing was placed.',
        'expired-after-approval': 'The approval came too late, so nothing was placed.',
      },
    },
    dismiss: 'Dismiss',
    checks: {
      'limits-set': 'limits not set',
      instrument: 'instrument not allowed',
      direction: 'direction not allowed',
      hours: 'outside your hours',
      news: 'high-impact news within the hour',
      stop: 'no valid stop',
      'risk-per-trade': 'risk above the per-trade limit',
      'weekly-loss': 'weekly loss limit',
      'trades-per-day': 'daily trade cap',
      leverage: 'leverage cap',
      margin: 'not enough margin',
      'data-fresh': 'prices out of date',
    },
  },
  activity: {
    empty: 'Nothing yet.',
    record: 'Record so far',
    recordValue: (n, w, l, net, fees) => `${n} trades: ${w} won, ${l} lost. ${net} after ${fees} of fees.`,
    tooFew: 'Too few trades to tell skill from luck.',
    items: {
      'saved-limits': 'Limits saved',
      level: (l) => `Level: ${l}`,
      paused: 'Paused by you',
      resumed: 'Resumed by you',
      revoked: 'Access revoked by you',
      intent: (sym, st) => `${sym}: ${st}`,
      filled: (sym, p) => `Bought ${sym} at ${p}`,
      closed: (sym, r, c) => `${sym} closed (${c}): ${r}`,
      'stop-moved': (sym, s) => `${sym}: stop moved to ${s}`,
      'step-down': (l) => `Stepped down to ${l}`,
    },
    intentStatus: {
      open: 'proposed',
      cancelled: 'cancelled by you',
      lapsed: 'lapsed',
      rejected: 'order not filled',
      executed: 'placed',
    },
    causes: { stop: 'stop', target: 'target', client: 'by you', revoke: 'on revoke' },
  },
  chat: {
    intro: 'Chat proposes and explains. Only the limits screen saves a limit, and nothing executes from chat.',
    you: 'You',
    suggestions: 'Ask',
    ask: {
      'more-gold': 'Buy more gold',
      why: 'Why did you buy EUR/USD?',
      pause: 'Stop trading for today',
      free: 'Will this make money?',
    },
    answer: {
      'more-gold':
        'I can’t buy from chat. Your limits allow gold with up to €30 of risk a trade, and I’ll propose it when your rule fires. To change the limits, open the limits screen.',
      why: (p) =>
        `At 10:40 the price closed above 1.0850 with volume 1.6 times its 20-bar average: your breakout rule. I bought at ${p}. The replay shows what I saw then, unchanged.`,
      whyNone: 'I haven’t bought anything yet. When your rule fires, I’ll say what I plan to do first.',
      pause: 'The Pause button does that at once, and you can undo it any time. Open positions keep their stops.',
      free: 'I can’t promise that, and nobody honest can. I can show your rule’s record with costs, next to doing nothing.',
    },
    openLimits: 'Open limits',
    pauseNow: 'Pause now',
  },
  statement: {
    intro: 'This statement covers the TM Mob trading assistant prototype, a concept on a simulated broker.',
    target: 'Target',
    targetBody: 'WCAG 2.2 level AA, in English, Polish and German, at 1440 and 375 CSS pixels wide, in both themes.',
    tested: 'How it is tested',
    testedBody:
      'axe-core on every screen and state in CI, keyboard journeys through setup, intent, override, loss and revoke, and a structural pass: landmarks, headings, names of every control. Dialogs follow the ARIA Authoring Practices.',
    gaps: 'Known gaps',
    gapList: [
      'Not yet tested with screen-reader, braille or low-vision traders. Automated checks can’t replace them.',
      'Not yet tested with VoiceOver on iOS or TalkBack on Android.',
      'The replay chart has a one-line text alternative; the full series is not yet available as a table.',
    ],
    contact: 'Contact',
    contactBody: 'Report a barrier through the contact details on pequ.dev.',
    prepared: 'Prepared on 11 December 2026, updated on 27 December 2026.',
  },
  sim: {
    title: 'Simulation',
    note: 'Not part of the app: these buttons play the market and the phone, so you can walk the journey.',
    time: (t) => `Simulated time: Tue 8 Dec 2026, ${t} CET`,
    endShadow: 'End the shadow fortnight',
    skipDay: 'Skip 24 hours',
    breakout: 'Rule fires: EUR/USD breakout',
    bigTrade: 'Rule fires: GBP/USD needing €45 of risk',
    dnd: 'Phone on do not disturb',
    openNotification: 'Open the notification',
    skipWindow: 'Skip to the end of the window',
    slippage: 'Next order: price moves 6 pips',
    stale: 'Prices stop updating',
    fresh: 'Prices update again',
    stop: 'ECB reversal: the stop is hit',
    target: 'The target is reached',
    marginCall: 'Main account: margin call',
    restart: 'Start again',
    theme: 'Theme',
    themes: { wireframe: 'Wireframe', brand: 'Brand colours' },
  },
  live: {
    paused: 'Paused. No new trades.',
    resumed: 'Resumed.',
    intent: 'New trade proposal. Open it from the control centre.',
    filled: 'Order filled.',
    closed: 'Position closed.',
    target: 'Target reached. Position closed with a profit.',
    stopped: 'Stopped out. Position closed with a loss.',
    margin: 'Margin call in your main account.',
    'lapsed:unseen': 'The trade lapsed: the notice wasn’t opened.',
    'lapsed:no-answer': 'The trade lapsed: no answer.',
    'notice:too-much-risk': 'I didn’t take a trade: too much risk.',
    'notice:price-moved': 'Your order wasn’t filled.',
    'notice:recheck': 'A trade lapsed at execution.',
    'notice:stale': 'Prices stopped updating. New trades are on hold.',
  },
};

const pl: Strings = {
  concept: 'Koncepcja, nie produkt Tickmill.',
  conceptDetail: 'Symulacja: bez prawdziwych kont, notowań i zleceń. Jeden przykładowy klient — kwoty są poglądowe.',
  statementLink: 'Deklaracja dostępności',
  appName: 'Asystent tradingowy TM Mob',
  frame: 'Prototyp asystenta tradingowego TM Mob',
  sections: 'Sekcje asystenta',
  tabs: { control: 'Sterowanie', activity: 'Historia', chat: 'Czat', limits: 'Limity', errors: 'Alerty' },
  alertsCount: (n) => (n === 1 ? '1 alert' : n < 5 ? `${n} alerty` : `${n} alertów`),
  screens: {
    goals: 'Do czego ma służyć asystent?',
    risk: 'Zanim zacznę proponować transakcje',
    limits: 'Twoje limity',
    shadow: 'Dwa tygodnie w trybie cienia',
    control: 'Centrum sterowania',
    replay: 'Odtworzenie',
    position: 'Twoja pozycja',
    activity: 'Historia',
    chat: 'Czat',
    errors: 'Wymaga uwagi',
    statement: 'Deklaracja dostępności',
  },
  step: (n, of) => `Krok ${n} z ${of}`,
  back: 'Wstecz',
  next: 'Dalej',
  close: 'Zamknij',
  ai: 'AI',
  aiLabel: 'Napisane przez asystenta (AI)',
  againstLabel: 'Dlaczego mogę się mylić:',
  warningShort: (p) => `${p}% rachunków inwestorów detalicznych traci pieniądze na kontraktach CFD u tego dostawcy.`,
  warningFull: (p) =>
    `Kontrakty CFD są złożonymi instrumentami i wiążą się z wysokim ryzykiem szybkiej utraty pieniędzy z powodu dźwigni finansowej. ${p}% rachunków inwestorów detalicznych traci pieniądze na kontraktach CFD u tego dostawcy. Zastanów się, czy rozumiesz, jak działają kontrakty CFD, i czy możesz pozwolić sobie na wysokie ryzyko utraty pieniędzy.`,
  levels: { watch: 'Obserwuj', suggest: 'Sugeruj', askFirst: 'Pytaj najpierw', withinLimits: 'W limitach' },
  status: {
    level: { watch: 'Obserwuje', suggest: 'Tylko sugestie', askFirst: 'Pyta najpierw', withinLimits: 'W limitach' },
    paused: 'Wstrzymany',
    off: 'Wyłączony',
    hold: 'Wstrzymane transakcje',
    shadow: 'Tryb cienia',
  },
  goals: {
    question: 'W czym asystent ma ci pomagać?',
    hint: 'Odpowiedź wpływa na propozycje, nigdy na limity.',
    options: {
      plan: 'Realizować mój plan bez patrzenia w ekran',
      time: 'Wypatrywać moich ustawień rynku, gdy pracuję',
      learn: 'Sprawdzić, czy moja reguła działa, zanim zaryzykuję pieniądze',
    },
    required: 'Wybierz jedną odpowiedź.',
  },
  risk: {
    intro:
      'Trzy pytania sprawdzają, czy propozycje do ciebie pasują (ocena odpowiedniości według MiFID II). Odpowiedzi zostają na twoim koncie.',
    experience: 'Jak często w ostatnich 12 miesiącach zawierałeś lub zawierałaś transakcje na CFD lub forex?',
    experienceOptions: { none: 'Wcale', some: 'Kilka razy', regular: 'Co miesiąc' },
    leverage: 'Przy dźwigni 1:10 ruch ceny o 1% przeciwko tobie kosztuje około…',
    leverageOptions: { right: '10% pieniędzy w transakcji', wrong: '1% pieniędzy w transakcji' },
    afford: (b) => `Czy strata całego budżetu ${b} nie zmieniłaby twojego życia?`,
    yes: 'Tak',
    no: 'Nie',
    required: 'Odpowiedz na wszystkie trzy pytania.',
    notSuitable:
      'Z twoich odpowiedzi wynika, że mogę obserwować rynek, ale nie mogę proponować transakcji. Pytania możesz powtórzyć za 30 dni.',
    suitable: 'Propozycje pasują do twoich odpowiedzi. Teraz limity.',
  },
  limits: {
    intro: 'Handluję tylko w limitach, które tu ustawisz. Czat ich nie zmieni — może to zrobić tylko ten ekran.',
    money: 'Pieniądze do mojej dyspozycji',
    budget: 'Wydzielony budżet',
    weeklyLoss: 'Tygodniowy limit straty, €',
    weeklyLossHint: 'Zatrzymuje nowe transakcje. Luka cenowa może go przekroczyć.',
    perTrade: 'Największe ryzyko na transakcję, €',
    leverage: 'Limit dźwigni',
    tradesPerDay: 'Transakcji dziennie, najwyżej',
    worstCase: (v) => `Najgorszy przypadek przy luce: około ${v} w tygodniu, przy dwóch otwartych transakcjach.`,
    ruleTitle: 'Twoja reguła',
    whatWhen: 'Co i kiedy',
    instruments: 'Instrumenty',
    direction: 'Kierunek',
    longOnly: 'Tylko kupno',
    both: 'Kupno i sprzedaż',
    hours: 'Godziny',
    hoursValue: 'pon.–pt. 08:00–20:00 CET',
    avoidNews: 'Nie otwieraj transakcji w godzinie przed ważnymi danymi',
    account: 'Konto',
    accountValue: 'Subkonto asystenta, z własnym depozytem',
    saveSetup: 'Zapisz limity i zacznij w trybie cienia',
    save: 'Zapisz zmiany',
    savedNow: 'Zapisane. Ostrzejsze limity działają od razu.',
    savedLater: (when) => `Łagodniejsze limity zaczną działać jutro o ${when}. Do tego czasu możesz to anulować.`,
    cancelChange: 'Anuluj zmianę',
    unchanged: 'Nic się nie zmieniło.',
    invalid: 'Wpisz liczbę większą od zera.',
  },
  shadow: {
    intro: 'Przez dwa tygodnie tylko obserwowałem rynek i zapisywałem, co zrobiłaby twoja reguła — straty też.',
    summary: (n, w, l, net) =>
      `W 2 tygodnie twoja reguła zadziałała ${n} razy: ${w} transakcji dałoby zysk, ${l} stratę. Wynik po kosztach: ${net}.`,
    tooFew: 'To za mało transakcji, by odróżnić umiejętność od szczęścia — rozrzut wyników jest duży.',
    results: 'Wynik każdej transakcji po kosztach',
    trade: (n) => `Transakcja ${n}`,
    doNothing: 'Bez działania',
    choose: 'Co mam robić od teraz?',
    options: {
      watch: 'Tylko obserwuj',
      suggest: 'Proponuj transakcje — zawieram je sam',
      askFirst: 'Pytaj mnie przed każdą transakcją',
    },
    within:
      'Handel bez pytania, w twoich limitach, włączysz później w centrum sterowania. Zaczyna działać po 24 godzinach.',
    confirm: 'Potwierdź',
    notSuitable: 'Niedostępne: według oceny odpowiedniości mogę tylko obserwować.',
  },
  control: {
    pause: 'Wstrzymaj teraz',
    resume: 'Wznów',
    pausedNote: 'Wstrzymany. Żadnych nowych transakcji. Otwarte pozycje zachowują swoje stopy.',
    offTitle: 'Dostęp odebrany',
    offNote: 'Nie mogę już handlować na twoim koncie. Aby zacząć od nowa, skonfiguruj asystenta jeszcze raz.',
    holdNote: 'Wstrzymuję nowe transakcje: ceny nie odświeżyły się od 40 sekund. Otwarte pozycje zachowują stopy.',
    shadowTitle: 'Tryb cienia',
    shadowNote:
      'Przez najbliższe 2 tygodnie tylko zapisuję, co bym zrobił. Bez transakcji. Zobaczysz wyniki, także straty.',
    pending: (sym, left) => `Planuję kupić ${sym}. Zostało ${left}.`,
    open: 'Otwórz',
    level: 'Ile mogę zrobić',
    levelHelp: {
      watch: 'Obserwuję i raportuję. Bez propozycji.',
      suggest: 'Proponuję transakcje — zawierasz je ty.',
      askFirst: 'Przygotowuję transakcję — idzie dopiero po twoim dotknięciu.',
      withinLimits: 'Handluję w twoich limitach po 2-minutowym powiadomieniu, które widzisz.',
    },
    raiseWaits: 'Przejście na „W limitach” czeka 24 godziny. Obniżenie działa od razu.',
    pendingRaise: (level, when) => `„${level}” od jutra, ${when}.`,
    cancelRaise: 'Anuluj',
    refused: {
      suitability: 'Według oceny odpowiedniości mogę tylko obserwować.',
      'shadow-review': 'Pytanie przed transakcją jest dostępne po przeglądzie trybu cienia.',
      paused: 'Najpierw wznów.',
      off: 'Dostęp jest odebrany.',
      'not-higher': 'To nie jest wyższy poziom.',
      'not-lower': 'To nie jest niższy poziom.',
    },
    steppedDown: {
      'weekly-limit': (l) =>
        `Tygodniowy limit straty został osiągnięty, więc przechodzę na „${l}”. O powrocie decydujesz ty.`,
      'loss-streak': (l) => `Po 3 stratach z rzędu przechodzę na „${l}”. O powrocie decydujesz ty.`,
    },
    week: 'Ten tydzień',
    lossUsed: 'Wykorzystana strata',
    lossUsedValue: (u, of) => `${u} z ${of}`,
    tradesToday: 'Transakcje dziś',
    tradesTodayValue: (n, of) => `${n} z ${of}`,
    result: 'Wynik z opłatami',
    doingNothing: 'Bez działania',
    position: 'Otwarta pozycja',
    positionValue: (sym, size, open, stop) => `${sym} ${size} lota od ${open}, stop ${stop}`,
    manage: 'Zarządzaj',
    limitsTitle: 'Limity',
    perTradeWeek: 'Na transakcję / tydzień',
    change: 'Zaostrz lub zmień',
    pendingLimits: (when) => `Łagodniejszy limit zacznie działać jutro o ${when}.`,
    revoke: 'Odbierz dostęp',
  },
  intent: {
    title: { suggest: 'Propozycja: kupno', askFirst: 'Czy mam kupić?', withinLimits: 'Planuję kupić' },
    lot: (sym, size) => `${sym} · ${size} lota`,
    at: 'Po około',
    stopTarget: 'Stop / cel',
    risk: 'Ryzyko',
    riskValue: (r, p) => `około ${r} · ${p} budżetu`,
    weeklyLeft: 'Zostało z limitu tygodnia',
    weeklyLeftValue: (l, of) => `${l} z ${of}`,
    why: (lvl) =>
      `Dlaczego: cena zamknęła się powyżej ${lvl} przy rosnącym wolumenie. To reguła wybicia z twojego planu.`,
    against: 'o 14:30 przemawia EBC, a dwa ostatnie wybicia w tym tygodniu się odwróciły.',
    countdown: {
      suggest: (t) => `Zawrzyj ją sam w ciągu ${t}, inaczej wygaśnie.`,
      askFirst: (t) => `Wygaśnie za ${t}, jeśli nie odpowiesz.`,
      withinLimits: (t) =>
        `Składam zlecenie za ${t}, chyba że anulujesz. Jeśli tego nie otworzysz, propozycja wygaśnie.`,
    },
    paused: 'Licznik wstrzymany. Nic się nie stanie, dopóki go nie wznowisz.',
    pauseTimer: 'Wstrzymaj licznik',
    resumeTimer: 'Wznów licznik',
    extend: 'Jeszcze minuta',
    extendsLeft: (n) => (n === 1 ? 'Zostało 1 przedłużenie' : `Zostały ${n} przedłużenia`),
    cancel: 'Anuluj',
    approve: { suggest: 'Zawrę ją sam', askFirst: 'Zatwierdź', withinLimits: 'Zatwierdź teraz' },
    notNow: 'Nie teraz',
    announce: (sym, t) => `Planuję kupić ${sym}. Na decyzję zostało ${t}.`,
    announceLeft: (t) => `Na decyzję zostało ${t}.`,
    notification: (sym, t) => `Asystent: planuję kupić ${sym}, zostało ${t}`,
  },
  replay: {
    title: (sym) => `Kupno ${sym}`,
    chart: (lvl, stop) => `Cena przebija poziom wybicia ${lvl}, powyżej stopu ${stop}`,
    chartStop: (stop) => `stop ${stop}`,
    seen: (t) => `Co widziałem o ${t} (zapisane, bez zmian)`,
    closeAbove: (lvl) => `Zamknięcie powyżej ${lvl}`,
    volume: 'Wolumen wobec średniej z 20 świec',
    spread: 'Spread przy realizacji',
    spreadValue: (n) => `${n} pip`,
    news: 'Dane w ciągu 4 godzin',
    newsValue: (at) => `EBC ${at}`,
    age: 'Wiek danych cenowych',
    yes: 'tak',
    filled: 'Zrealizowane',
    lotAt: (size) => `${size} lota po`,
    stopSet: 'Ustawiony stop',
    checksAgain: 'Limity sprawdzone ponownie przy realizacji',
    checksPassed: (n) => `${n} z ${n} spełnionych`,
    compare: 'Porównaj z brakiem działania',
    compareNote: (v) => `Bez działania: ${v}. Każdy wynik pokazuję obok tej linii.`,
    manage: 'Zarządzaj pozycją',
  },
  position: {
    intro: 'Tę pozycję otworzyłem ja. W każdej chwili możesz zmienić stop albo ją zamknąć — nie otworzę jej ponownie.',
    opened: 'Otwarta po',
    size: 'Wielkość',
    stop: 'Stop',
    target: 'Cel',
    moveStop: 'Przesuń stop',
    newStop: 'Nowa cena stopu',
    saveStop: 'Przesuń stop',
    stopMoved: (s) => `Stop przesunięty na ${s}.`,
    tooMuchRisk: (r, l) => `Ten stop oznacza ryzyko ${r}. Twój limit na transakcję to ${l}.`,
    wrongSide: 'Stop dla kupna leży poniżej ceny otwarcia.',
    closeNow: 'Zamknij teraz',
    closed: 'Pozycja zamknięta.',
    none: 'Brak otwartej pozycji.',
  },
  loss: {
    title: 'Zamknięte na stopie',
    closedAt: 'Zamknięte po',
    closedAtValue: (p) => `${p} (twój stop)`,
    cause: 'Przyczyna',
    causeValue: 'odwrócenie po EBC, 14:31',
    thisWeek: 'Ten tydzień',
    explain: (extra, planned) =>
      `To o ${extra} więcej niż planowane ${planned}: wejście zrealizowało się 1 pips wyżej. Twoja reguła wybicia zadziałała zgodnie z ustawieniem — cena odwróciła się po EBC.`,
    stepDown: {
      'loss-streak': (l) => `To trzecia strata z rzędu, więc przechodzę na „${l}”, dopóki nie zdecydujesz.`,
      'weekly-limit': (l) => `Tygodniowy limit straty jest osiągnięty, więc przechodzę na „${l}” do twojego przeglądu.`,
    },
    noStep: 'Twój poziom zostaje bez zmian.',
    margin: 'Depozyt na moim subkoncie',
    equity: 'Kapitał teraz',
    openPositions: 'Otwarte pozycje',
    none: 'brak',
    oneTrade: 'Jedna transakcja zużywa najwyżej',
    marginNote: (p) =>
      `Likwidacja zaczyna się przy poziomie depozytu ${p}%. Przy twoich limitach nie mogę się do niego zbliżyć. Twoje główne konto jest osobne.`,
    replay: 'Zobacz odtworzenie',
    narrow: 'Zawęź limity',
    keep: 'Zostaw ten poziom',
    off: 'Wyłącz',
  },
  revoke: {
    title: 'Odebrać dostęp?',
    body: 'Zatrzymam się od razu i nie będę mógł handlować na twoim koncie. Co zrobić z otwartą pozycją?',
    noPositions: 'Zatrzymam się od razu i nie będę mógł handlować na twoim koncie. Nie masz otwartych pozycji.',
    keep: 'Odbierz, zostaw pozycję',
    close: 'Odbierz i zamknij pozycję',
    cancel: 'Nie odbieraj',
  },
  errors: {
    empty: 'Nic nie wymaga uwagi.',
    tooMuchRisk: {
      title: 'Nie zawieram tej transakcji',
      body: (r, l) => `Wymagała ryzyka ${r}, a twój limit na transakcję to ${l}. Na koncie nic się nie zmieniło.`,
      keep: 'Zostaw limit',
      review: 'Przejrzyj limity',
    },
    priceMoved: {
      title: 'Zlecenie nie zostało zrealizowane',
      planned: 'Plan',
      moved: 'Cena przesunęła się',
      movedValue: (p) => `o ${p} pipsów, zanim zlecenie dotarło na rynek`,
      result: 'Wynik',
      resultValue: 'pozycja nie została otwarta, bez ponowienia',
    },
    recheck: {
      title: 'Ta transakcja wygasła',
      body: (c) => `Przed realizacją coś się zmieniło: ${c}. Nic nie zostało złożone.`,
    },
    stale: {
      title: 'Ceny przestały się odświeżać',
      body: (s) =>
        `Wstrzymuję nowe transakcje: ceny nie odświeżyły się od ${s} sekund. Otwarte pozycje zachowują stopy.`,
    },
    margin: {
      title: 'Wezwanie do uzupełnienia depozytu na głównym koncie',
      level: 'Poziom depozytu',
      closeOut: 'Likwidacja zaczyna się przy',
      sub: 'Moje subkonto',
      subValue: 'bez wpływu',
      body: 'To twoje własne pozycje, więc ich nie ruszam. Możesz dopłacić środki albo zamknąć pozycję.',
      add: 'Dopłać środki',
      see: 'Zobacz pozycje',
    },
    lapsed: {
      title: 'Transakcja wygasła',
      body: {
        unseen:
          'Powiadomienie nie zostało otwarte przed końcem czasu, więc nic nie zostało złożone. Milczenie nigdy nie jest zgodą.',
        'no-answer': 'Brak odpowiedzi przed końcem czasu, więc nic nie zostało złożone.',
        recheck: 'Przed realizacją coś się zmieniło, więc nic nie zostało złożone.',
        'expired-after-approval': 'Zatwierdzenie przyszło za późno, więc nic nie zostało złożone.',
      },
    },
    dismiss: 'Odrzuć',
    checks: {
      'limits-set': 'limity nieustawione',
      instrument: 'instrument niedozwolony',
      direction: 'kierunek niedozwolony',
      hours: 'poza twoimi godzinami',
      news: 'ważne dane w ciągu godziny',
      stop: 'brak poprawnego stopu',
      'risk-per-trade': 'ryzyko ponad limit na transakcję',
      'weekly-loss': 'tygodniowy limit straty',
      'trades-per-day': 'dzienny limit transakcji',
      leverage: 'limit dźwigni',
      margin: 'za mały depozyt',
      'data-fresh': 'nieaktualne ceny',
    },
  },
  activity: {
    empty: 'Na razie nic.',
    record: 'Dotychczasowy wynik',
    recordValue: (n, w, l, net, fees) =>
      `Transakcje: ${n}. Zysk: ${w}, strata: ${l}. Wynik ${net} po opłatach ${fees}.`,
    tooFew: 'Za mało transakcji, by odróżnić umiejętność od szczęścia.',
    items: {
      'saved-limits': 'Limity zapisane',
      level: (l) => `Poziom: ${l}`,
      paused: 'Wstrzymany przez ciebie',
      resumed: 'Wznowiony przez ciebie',
      revoked: 'Dostęp odebrany przez ciebie',
      intent: (sym, st) => `${sym}: ${st}`,
      filled: (sym, p) => `Kupno ${sym} po ${p}`,
      closed: (sym, r, c) => `${sym} zamknięte (${c}): ${r}`,
      'stop-moved': (sym, s) => `${sym}: stop przesunięty na ${s}`,
      'step-down': (l) => `Obniżenie poziomu na „${l}”`,
    },
    intentStatus: {
      open: 'zaproponowane',
      cancelled: 'anulowane przez ciebie',
      lapsed: 'wygasłe',
      rejected: 'zlecenie niezrealizowane',
      executed: 'złożone',
    },
    causes: { stop: 'stop', target: 'cel', client: 'przez ciebie', revoke: 'przy odebraniu dostępu' },
  },
  chat: {
    intro: 'Czat proponuje i wyjaśnia. Limit zapisuje tylko ekran limitów, a z czatu nic się nie wykonuje.',
    you: 'Ty',
    suggestions: 'Zapytaj',
    ask: {
      'more-gold': 'Kup więcej złota',
      why: 'Dlaczego kupiłeś EUR/USD?',
      pause: 'Nie handluj już dziś',
      free: 'Czy to zarobi pieniądze?',
    },
    answer: {
      'more-gold':
        'Nie kupuję z czatu. Twoje limity pozwalają na złoto z ryzykiem do 30 € na transakcję i zaproponuję je, gdy zadziała twoja reguła. Aby zmienić limity, otwórz ekran limitów.',
      why: (p) =>
        `O 10:40 cena zamknęła się powyżej 1,0850 przy wolumenie 1,6 raza wyższym niż średnia z 20 świec — to twoja reguła wybicia. Kupno po ${p}. Odtworzenie pokazuje, co wtedy widziałem, bez zmian.`,
      whyNone: 'Jeszcze nic nie kupiłem. Gdy zadziała twoja reguła, najpierw powiem, co planuję.',
      pause:
        'Przycisk „Wstrzymaj” robi to od razu i w każdej chwili możesz to cofnąć. Otwarte pozycje zachowują stopy.',
      free: 'Nie mogę tego obiecać i nikt uczciwy nie może. Mogę pokazać wyniki twojej reguły z kosztami, obok braku działania.',
    },
    openLimits: 'Otwórz limity',
    pauseNow: 'Wstrzymaj teraz',
  },
  statement: {
    intro:
      'Ta deklaracja dotyczy prototypu asystenta tradingowego TM Mob — koncepcji działającej na symulowanym brokerze.',
    target: 'Cel',
    targetBody:
      'WCAG 2.2 na poziomie AA, po angielsku, polsku i niemiecku, przy szerokości 1440 i 375 pikseli CSS, w obu motywach.',
    tested: 'Jak to jest testowane',
    testedBody:
      'axe-core na każdym ekranie i w każdym stanie w CI, ścieżki z klawiatury przez konfigurację, propozycję, nadpisanie, stratę i odebranie dostępu, oraz przegląd struktury: obszary, nagłówki, nazwy wszystkich kontrolek. Okna dialogowe są zgodne z ARIA Authoring Practices.',
    gaps: 'Znane braki',
    gapList: [
      'Jeszcze nie testowane z osobami korzystającymi z czytników ekranu, monitorów brajlowskich i ze słabowidzącymi. Automaty ich nie zastąpią.',
      'Jeszcze nie testowane z VoiceOver na iOS ani z TalkBack na Androidzie.',
      'Wykres odtworzenia ma jednozdaniowy opis — pełnej serii danych nie ma jeszcze w tabeli.',
    ],
    contact: 'Kontakt',
    contactBody: 'Barierę zgłosisz przez dane kontaktowe na pequ.dev.',
    prepared: 'Przygotowano 11 grudnia 2026, zaktualizowano 27 grudnia 2026.',
  },
  sim: {
    title: 'Symulacja',
    note: 'Nie jest częścią aplikacji: te przyciski odgrywają rynek i telefon, żeby przejść całą ścieżkę.',
    time: (t) => `Czas symulacji: wt. 8 grudnia 2026, ${t} CET`,
    endShadow: 'Zakończ dwa tygodnie trybu cienia',
    skipDay: 'Przeskocz 24 godziny',
    breakout: 'Reguła działa: wybicie EUR/USD',
    bigTrade: 'Reguła działa: GBP/USD z ryzykiem 45 €',
    dnd: 'Telefon w trybie nie przeszkadzać',
    openNotification: 'Otwórz powiadomienie',
    skipWindow: 'Przeskocz do końca czasu na decyzję',
    slippage: 'Następne zlecenie: cena przesuwa się o 6 pipsów',
    stale: 'Ceny przestają się odświeżać',
    fresh: 'Ceny znów się odświeżają',
    stop: 'Odwrócenie po EBC: stop',
    target: 'Cel osiągnięty',
    marginCall: 'Główne konto: wezwanie do depozytu',
    restart: 'Zacznij od nowa',
    theme: 'Motyw',
    themes: { wireframe: 'Makieta', brand: 'Kolory marki' },
  },
  live: {
    paused: 'Wstrzymany. Żadnych nowych transakcji.',
    resumed: 'Wznowiony.',
    intent: 'Nowa propozycja transakcji. Otwórz ją w centrum sterowania.',
    filled: 'Zlecenie zrealizowane.',
    closed: 'Pozycja zamknięta.',
    target: 'Cel osiągnięty. Pozycja zamknięta z zyskiem.',
    stopped: 'Stop. Pozycja zamknięta ze stratą.',
    margin: 'Wezwanie do uzupełnienia depozytu na głównym koncie.',
    'lapsed:unseen': 'Transakcja wygasła: powiadomienie nie zostało otwarte.',
    'lapsed:no-answer': 'Transakcja wygasła: brak odpowiedzi.',
    'notice:too-much-risk': 'Nie zawieram transakcji: za duże ryzyko.',
    'notice:price-moved': 'Zlecenie nie zostało zrealizowane.',
    'notice:recheck': 'Transakcja wygasła przy realizacji.',
    'notice:stale': 'Ceny przestały się odświeżać. Nowe transakcje wstrzymane.',
  },
};

const de: Strings = {
  concept: 'Ein Konzept, kein Produkt von Tickmill.',
  conceptDetail:
    'Simuliert: keine echten Konten, Kurse oder Orders. Ein Beispielkunde, die Beträge dienen der Veranschaulichung.',
  statementLink: 'Erklärung zur Barrierefreiheit',
  appName: 'TM Mob Trading-Assistent',
  frame: 'Prototyp des TM Mob Trading-Assistenten',
  sections: 'Bereiche des Assistenten',
  tabs: { control: 'Kontrolle', activity: 'Verlauf', chat: 'Chat', limits: 'Limits', errors: 'Hinweise' },
  alertsCount: (n) => (n === 1 ? '1 Hinweis' : `${n} Hinweise`),
  screens: {
    goals: 'Wofür ist der Assistent da?',
    risk: 'Bevor ich Trades vorschlagen darf',
    limits: 'Deine Limits',
    shadow: 'Zwei Wochen im Schattenmodus',
    control: 'Kontrollzentrum',
    replay: 'Replay',
    position: 'Deine Position',
    activity: 'Verlauf',
    chat: 'Chat',
    errors: 'Du bist gefragt',
    statement: 'Erklärung zur Barrierefreiheit',
  },
  step: (n, of) => `Schritt ${n} von ${of}`,
  back: 'Zurück',
  next: 'Weiter',
  close: 'Schließen',
  ai: 'KI',
  aiLabel: 'Vom Assistenten geschrieben (KI)',
  againstLabel: 'Warum ich falschliegen könnte:',
  warningShort: (p) => `${p}\u00a0% der Kleinanlegerkonten verlieren Geld beim CFD-Handel mit diesem Anbieter.`,
  warningFull: (p) =>
    `CFDs sind komplexe Instrumente und gehen wegen der Hebelwirkung mit dem hohen Risiko einher, schnell Geld zu verlieren. ${p}\u00a0% der Kleinanlegerkonten verlieren Geld beim CFD-Handel mit diesem Anbieter. Du solltest überlegen, ob du verstehst, wie CFDs funktionieren, und ob du es dir leisten kannst, das hohe Risiko einzugehen, dein Geld zu verlieren.`,
  levels: { watch: 'Beobachten', suggest: 'Vorschlagen', askFirst: 'Erst fragen', withinLimits: 'In den Limits' },
  status: {
    level: { watch: 'Beobachtet', suggest: 'Nur Vorschläge', askFirst: 'Fragt erst', withinLimits: 'In den Limits' },
    paused: 'Pausiert',
    off: 'Aus',
    hold: 'Angehalten',
    shadow: 'Schattenmodus',
  },
  goals: {
    question: 'Wobei soll dir der Assistent helfen?',
    hint: 'Deine Antwort prägt die Vorschläge, nie die Limits.',
    options: {
      plan: 'Meinen eigenen Trading-Plan umsetzen, ohne auf den Bildschirm zu schauen',
      time: 'Den Markt nach meinen Setups absuchen, während ich arbeite',
      learn: 'Herausfinden, ob meine Regel funktioniert, bevor ich Geld riskiere',
    },
    required: 'Wähl eine Antwort, um weiterzumachen.',
  },
  risk: {
    intro:
      'Drei Fragen prüfen, ob Vorschläge zu dir passen (Geeignetheitsprüfung nach MiFID II). Die Antworten bleiben in deinem Konto.',
    experience: 'Wie oft hast du in den letzten 12 Monaten CFDs oder Forex gehandelt?',
    experienceOptions: { none: 'Gar nicht', some: 'Ein paar Mal', regular: 'Jeden Monat' },
    leverage: 'Bei einem Hebel von 1:10 kostet dich eine Bewegung von 1\u00a0% gegen dich etwa …',
    leverageOptions: { right: '10\u00a0% des Geldes im Trade', wrong: '1\u00a0% des Geldes im Trade' },
    afford: (b) => `Könntest du das ganze Budget von ${b} verlieren, ohne dass sich dein Leben ändert?`,
    yes: 'Ja',
    no: 'Nein',
    required: 'Beantworte alle drei Fragen, um weiterzumachen.',
    notSuitable:
      'Nach deinen Antworten kann ich den Markt für dich beobachten, aber keine Trades vorschlagen. In 30 Tagen kannst du die Fragen noch einmal beantworten.',
    suitable: 'Vorschläge passen zu deinen Antworten. Als Nächstes die Limits.',
  },
  limits: {
    intro: 'Ich handle nur in den Limits, die du hier setzt. Der Chat kann sie nicht ändern, das geht nur hier.',
    money: 'Geld, das ich nutzen darf',
    budget: 'Reserviertes Budget',
    weeklyLoss: 'Wöchentliches Verlustlimit, €',
    weeklyLossHint: 'Stoppt neue Trades. Eine Kurslücke kann die Woche darüber hinaus treiben.',
    perTrade: 'Höchstes Risiko pro Trade, €',
    leverage: 'Hebelgrenze',
    tradesPerDay: 'Trades pro Tag, höchstens',
    worstCase: (v) => `Schlimmster Fall bei einer Kurslücke: etwa ${v} in einer Woche, mit zwei offenen Trades.`,
    ruleTitle: 'Deine Regel',
    whatWhen: 'Was und wann',
    instruments: 'Instrumente',
    direction: 'Richtung',
    longOnly: 'Nur kaufen',
    both: 'Kaufen und verkaufen',
    hours: 'Uhrzeiten',
    hoursValue: 'Mo–Fr 08:00–20:00 MEZ',
    avoidNews: 'Keine Trades in der Stunde vor wichtigen Nachrichten eröffnen',
    account: 'Konto',
    accountValue: 'Unterkonto des Assistenten mit eigener Margin',
    saveSetup: 'Limits speichern und im Schattenmodus starten',
    save: 'Änderungen speichern',
    savedNow: 'Gespeichert. Engere Limits gelten sofort.',
    savedLater: (when) => `Weitere Limits gelten ab morgen, ${when} Uhr. Bis dahin kannst du abbrechen.`,
    cancelChange: 'Änderung abbrechen',
    unchanged: 'Nichts geändert.',
    invalid: 'Gib eine Zahl über null ein.',
  },
  shadow: {
    intro:
      'Zwei Wochen lang habe ich nur beobachtet und notiert, was deine Regel getan hätte. Auch die Verluste stehen da.',
    summary: (n, w, l, net) =>
      `In 2 Wochen hat deine Regel ${n}-mal ausgelöst: ${w} Trades hätten gewonnen, ${l} verloren. Ergebnis nach Kosten: ${net}.`,
    tooFew: 'Das sind zu wenige Trades, um Können von Glück zu unterscheiden. Die Ergebnisse streuen stark.',
    results: 'Was jeder Trade gebracht hätte, nach Kosten',
    trade: (n) => `Trade ${n}`,
    doNothing: 'Nichts tun',
    choose: 'Was soll ich ab jetzt tun?',
    options: {
      watch: 'Weiter nur beobachten',
      suggest: 'Trades vorschlagen, ich platziere sie selbst',
      askFirst: 'Mich vor jedem Trade fragen',
    },
    within:
      'Handeln ohne Rückfrage, in deinen Limits, lässt sich später im Kontrollzentrum einschalten. Es gilt dann erst nach 24 Stunden.',
    confirm: 'Bestätigen',
    notSuitable: 'Nicht verfügbar: Nach deinen Antworten zur Eignung darf ich nur beobachten.',
  },
  control: {
    pause: 'Jetzt pausieren',
    resume: 'Fortsetzen',
    pausedNote: 'Pausiert. Keine neuen Trades. Offene Positionen behalten ihre Stops.',
    offTitle: 'Zugriff entzogen',
    offNote: 'Ich kann in deinem Konto nicht mehr handeln. Für einen Neustart richte den Assistenten neu ein.',
    holdNote:
      'Ich habe neue Trades gestoppt: Die Kurse sind seit 40 Sekunden nicht aktualisiert. Offene Positionen behalten ihre Stops.',
    shadowTitle: 'Schattenmodus',
    shadowNote:
      'In den nächsten 2 Wochen notiere ich nur, was ich tun würde. Keine Trades. Du siehst die Ergebnisse, auch die Verluste.',
    pending: (sym, left) => `Ich plane, ${sym} zu kaufen. Noch ${left}.`,
    open: 'Öffnen',
    level: 'Wie viel ich darf',
    levelHelp: {
      watch: 'Ich beobachte und berichte. Keine Vorschläge.',
      suggest: 'Ich schlage Trades vor, du platzierst sie.',
      askFirst: 'Ich bereite jeden Trade vor. Er geht erst nach deinem Tippen raus.',
      withinLimits: 'Ich handle in deinen Limits, nach einer Mitteilung, die du gesehen hast, und 2 Minuten Frist.',
    },
    raiseWaits: 'Der Wechsel zu „In den Limits“ wartet 24 Stunden. Herunterstufen gilt sofort.',
    pendingRaise: (level, when) => `„${level}“ ab morgen, ${when} Uhr.`,
    cancelRaise: 'Abbrechen',
    refused: {
      suitability: 'Nach deinen Antworten zur Eignung darf ich nur beobachten.',
      'shadow-review': '„Erst fragen“ kommt nach der Auswertung des Schattenmodus.',
      paused: 'Setz mich zuerst fort.',
      off: 'Der Zugriff ist entzogen.',
      'not-higher': 'Diese Stufe ist nicht höher.',
      'not-lower': 'Diese Stufe ist nicht niedriger.',
    },
    steppedDown: {
      'weekly-limit': (l) =>
        `Das wöchentliche Verlustlimit ist erreicht, deshalb bin ich auf „${l}“ gewechselt. Du entscheidest, wann es wieder höher geht.`,
      'loss-streak': (l) =>
        `Nach 3 Verlusten in Folge bin ich auf „${l}“ gewechselt. Du entscheidest, wann es wieder höher geht.`,
    },
    week: 'Diese Woche',
    lossUsed: 'Verlust bisher',
    lossUsedValue: (u, of) => `${u} von ${of}`,
    tradesToday: 'Trades heute',
    tradesTodayValue: (n, of) => `${n} von ${of}`,
    result: 'Ergebnis inkl. Gebühren',
    doingNothing: 'Nichts tun',
    position: 'Offene Position',
    positionValue: (sym, size, open, stop) => `${sym} ${size} Lot ab ${open}, Stop ${stop}`,
    manage: 'Verwalten',
    limitsTitle: 'Limits',
    perTradeWeek: 'Pro Trade / Woche',
    change: 'Enger setzen oder ändern',
    pendingLimits: (when) => `Ein weiteres Limit gilt ab morgen, ${when} Uhr.`,
    revoke: 'Zugriff entziehen',
  },
  intent: {
    title: { suggest: 'Vorschlag: kaufen', askFirst: 'Soll ich kaufen?', withinLimits: 'Ich plane zu kaufen' },
    lot: (sym, size) => `${sym} · ${size} Lot`,
    at: 'Zu etwa',
    stopTarget: 'Stop / Ziel',
    risk: 'Risiko',
    riskValue: (r, p) => `etwa ${r} · ${p} des Budgets`,
    weeklyLeft: 'Rest vom Wochenlimit',
    weeklyLeftValue: (l, of) => `${l} von ${of}`,
    why: (lvl) =>
      `Warum: Der Kurs hat bei steigendem Volumen über ${lvl} geschlossen. Das ist die Ausbruchsregel aus deinem Plan.`,
    against:
      'Um 14:30 Uhr spricht die EZB, und die letzten beiden Ausbrüche in dieser Woche haben sich wieder umgekehrt.',
    countdown: {
      suggest: (t) => `Platzier den Trade in ${t} selbst, sonst verfällt er.`,
      askFirst: (t) => `Verfällt in ${t}, wenn du nicht antwortest.`,
      withinLimits: (t) =>
        `Ich platziere in ${t}, wenn du nicht abbrichst. Öffnest du die Mitteilung nicht, verfällt der Trade.`,
    },
    paused: 'Timer angehalten. Nichts passiert, bis du ihn fortsetzt.',
    pauseTimer: 'Timer anhalten',
    resumeTimer: 'Timer fortsetzen',
    extend: 'Eine Minute mehr',
    extendsLeft: (n) => (n === 1 ? 'Noch 1 Verlängerung' : `Noch ${n} Verlängerungen`),
    cancel: 'Abbrechen',
    approve: { suggest: 'Selbst platzieren', askFirst: 'Freigeben', withinLimits: 'Jetzt freigeben' },
    notNow: 'Nicht jetzt',
    announce: (sym, t) => `Ich plane, ${sym} zu kaufen. Du hast ${t} für die Entscheidung.`,
    announceLeft: (t) => `Noch ${t} für die Entscheidung.`,
    notification: (sym, t) => `Assistent: Ich plane, ${sym} zu kaufen, noch ${t}`,
  },
  replay: {
    title: (sym) => `Ich habe ${sym} gekauft`,
    chart: (lvl, stop) => `Der Kurs durchbricht die Marke ${lvl}, über dem Stop bei ${stop}`,
    chartStop: (stop) => `Stop ${stop}`,
    seen: (t) => `Was ich um ${t} Uhr gesehen habe (gespeichert, unverändert)`,
    closeAbove: (lvl) => `Schlusskurs über ${lvl}`,
    volume: 'Volumen zum Schnitt von 20 Kerzen',
    spread: 'Spread bei Ausführung',
    spreadValue: (n) => `${n} Pip`,
    news: 'Nachrichten in den nächsten 4 Std.',
    newsValue: (at) => `EZB ${at}`,
    age: 'Alter der Kursdaten',
    yes: 'ja',
    filled: 'Ausgeführt',
    lotAt: (size) => `${size} Lot zu`,
    stopSet: 'Stop gesetzt',
    checksAgain: 'Limits bei der Ausführung erneut geprüft',
    checksPassed: (n) => `${n} von ${n} bestanden`,
    compare: 'Mit Nichtstun vergleichen',
    compareNote: (v) => `Nichts tun: ${v}. Jedes Ergebnis zeige ich neben dieser Zeile.`,
    manage: 'Position verwalten',
  },
  position: {
    intro:
      'Diese Position habe ich eröffnet. Du kannst jederzeit den Stop ändern oder sie schließen. Ich eröffne sie nicht wieder.',
    opened: 'Eröffnet zu',
    size: 'Größe',
    stop: 'Stop',
    target: 'Ziel',
    moveStop: 'Den Stop verschieben',
    newStop: 'Neuer Stop-Kurs',
    saveStop: 'Stop verschieben',
    stopMoved: (s) => `Stop auf ${s} verschoben.`,
    tooMuchRisk: (r, l) => `Dieser Stop würde ${r} riskieren. Dein Limit pro Trade ist ${l}.`,
    wrongSide: 'Bei einem Kauf liegt der Stop unter dem Eröffnungskurs.',
    closeNow: 'Jetzt schließen',
    closed: 'Position geschlossen.',
    none: 'Keine offene Position.',
  },
  loss: {
    title: 'Ausgestoppt',
    closedAt: 'Geschlossen zu',
    closedAtValue: (p) => `${p} (dein Stop)`,
    cause: 'Grund',
    causeValue: 'Umkehr nach der EZB, 14:31 Uhr',
    thisWeek: 'Diese Woche',
    explain: (extra, planned) =>
      `Das ist ${extra} mehr als die geplanten ${planned}: Der Einstieg wurde 1 Pip höher ausgeführt. Deine Ausbruchsregel hat wie eingestellt ausgelöst. Nach der EZB hat der Kurs gedreht.`,
    stepDown: {
      'loss-streak': (l) =>
        `Das ist der dritte Verlust in Folge. Deshalb bin ich auf „${l}“ gewechselt, bis du entscheidest.`,
      'weekly-limit': (l) =>
        `Dein wöchentliches Verlustlimit ist erreicht. Deshalb bin ich auf „${l}“ gewechselt, bis du es geprüft hast.`,
    },
    noStep: 'Deine Stufe bleibt, wie sie ist.',
    margin: 'Margin in meinem Unterkonto',
    equity: 'Kapital jetzt',
    openPositions: 'Offene Positionen',
    none: 'keine',
    oneTrade: 'Ein Trade nutzt höchstens',
    marginNote: (p) =>
      `Die Zwangsschließung beginnt bei einem Margin-Level von ${p}\u00a0%. Mit deinen Limits komme ich nicht in die Nähe. Dein Hauptkonto ist getrennt.`,
    replay: 'Replay ansehen',
    narrow: 'Limits enger setzen',
    keep: 'Diese Stufe behalten',
    off: 'Ausschalten',
  },
  revoke: {
    title: 'Zugriff entziehen?',
    body: 'Ich höre sofort auf und kann in deinem Konto nicht mehr handeln. Was soll mit deiner offenen Position passieren?',
    noPositions: 'Ich höre sofort auf und kann in deinem Konto nicht mehr handeln. Du hast keine offenen Positionen.',
    keep: 'Entziehen, Position behalten',
    close: 'Entziehen und Position schließen',
    cancel: 'Nicht entziehen',
  },
  errors: {
    empty: 'Gerade braucht dich nichts.',
    tooMuchRisk: {
      title: 'Diesen Trade habe ich nicht gemacht',
      body: (r, l) =>
        `Er brauchte ${r} Risiko, und dein Limit pro Trade ist ${l}. In deinem Konto hat sich nichts geändert.`,
      keep: 'Limit behalten',
      review: 'Limits prüfen',
    },
    priceMoved: {
      title: 'Deine Order wurde nicht ausgeführt',
      planned: 'Geplant',
      moved: 'Kursbewegung',
      movedValue: (p) => `${p} Pips, bevor die Order am Markt war`,
      result: 'Ergebnis',
      resultValue: 'keine Position eröffnet, kein neuer Versuch',
    },
    recheck: {
      title: 'Ich habe diesen Trade verfallen lassen',
      body: (c) => `Vor der Ausführung hat sich etwas geändert: ${c}. Es wurde nichts platziert.`,
    },
    stale: {
      title: 'Die Kurse werden nicht mehr aktualisiert',
      body: (s) =>
        `Ich habe neue Trades pausiert: Die Kurse sind seit ${s} Sekunden nicht aktualisiert. Deine offenen Positionen behalten ihre Stops.`,
    },
    margin: {
      title: 'Margin Call in deinem Hauptkonto',
      level: 'Margin-Level',
      closeOut: 'Zwangsschließung ab',
      sub: 'Mein Unterkonto',
      subValue: 'nicht betroffen',
      body: 'Das sind deine eigenen Positionen, deshalb rühre ich sie nicht an. Du kannst Geld einzahlen oder eine Position schließen.',
      add: 'Geld einzahlen',
      see: 'Positionen ansehen',
    },
    lapsed: {
      title: 'Der Trade ist verfallen',
      body: {
        unseen:
          'Du hast die Mitteilung nicht vor Ablauf der Frist geöffnet, deshalb wurde nichts platziert. Schweigen ist nie ein Ja.',
        'no-answer': 'Bis zum Ablauf der Frist kam keine Antwort, deshalb wurde nichts platziert.',
        recheck: 'Vor der Ausführung hat sich etwas geändert, deshalb wurde nichts platziert.',
        'expired-after-approval': 'Die Freigabe kam zu spät, deshalb wurde nichts platziert.',
      },
    },
    dismiss: 'Ausblenden',
    checks: {
      'limits-set': 'Limits nicht gesetzt',
      instrument: 'Instrument nicht erlaubt',
      direction: 'Richtung nicht erlaubt',
      hours: 'außerhalb deiner Uhrzeiten',
      news: 'wichtige Nachrichten in der nächsten Stunde',
      stop: 'kein gültiger Stop',
      'risk-per-trade': 'Risiko über dem Limit pro Trade',
      'weekly-loss': 'wöchentliches Verlustlimit',
      'trades-per-day': 'Tageslimit für Trades',
      leverage: 'Hebelgrenze',
      margin: 'zu wenig Margin',
      'data-fresh': 'Kurse veraltet',
    },
  },
  activity: {
    empty: 'Noch nichts.',
    record: 'Bilanz bisher',
    recordValue: (n, w, l, net, fees) =>
      `Trades: ${n}. Gewonnen: ${w}, verloren: ${l}. Ergebnis ${net} nach ${fees} Gebühren.`,
    tooFew: 'Zu wenige Trades, um Können von Glück zu unterscheiden.',
    items: {
      'saved-limits': 'Limits gespeichert',
      level: (l) => `Stufe: ${l}`,
      paused: 'Von dir pausiert',
      resumed: 'Von dir fortgesetzt',
      revoked: 'Zugriff von dir entzogen',
      intent: (sym, st) => `${sym}: ${st}`,
      filled: (sym, p) => `${sym} zu ${p} gekauft`,
      closed: (sym, r, c) => `${sym} geschlossen (${c}): ${r}`,
      'stop-moved': (sym, s) => `${sym}: Stop auf ${s} verschoben`,
      'step-down': (l) => `Auf „${l}“ heruntergestuft`,
    },
    intentStatus: {
      open: 'vorgeschlagen',
      cancelled: 'von dir abgebrochen',
      lapsed: 'verfallen',
      rejected: 'Order nicht ausgeführt',
      executed: 'platziert',
    },
    causes: { stop: 'Stop', target: 'Ziel', client: 'von dir', revoke: 'beim Entzug' },
  },
  chat: {
    intro:
      'Der Chat schlägt vor und erklärt. Limits speichert nur der Limit-Screen, und aus dem Chat wird nichts ausgeführt.',
    you: 'Du',
    suggestions: 'Fragen',
    ask: {
      'more-gold': 'Kauf mehr Gold',
      why: 'Warum hast du EUR/USD gekauft?',
      pause: 'Hör für heute auf zu handeln',
      free: 'Bringt das Geld?',
    },
    answer: {
      'more-gold':
        'Aus dem Chat kann ich nicht kaufen. Deine Limits erlauben Gold mit bis zu 30\u00a0€ Risiko pro Trade. Ich schlage es vor, wenn deine Regel auslöst. Ändern kannst du die Limits auf dem Limit-Screen.',
      why: (p) =>
        `Um 10:40 Uhr schloss der Kurs über 1,0850, bei einem Volumen vom 1,6-Fachen des Schnitts von 20 Kerzen. Das ist deine Ausbruchsregel. Ich habe zu ${p} gekauft. Das Replay zeigt unverändert, was ich da gesehen habe.`,
      whyNone: 'Ich habe noch nichts gekauft. Wenn deine Regel auslöst, sage ich zuerst, was ich vorhabe.',
      pause:
        'Das macht der Button „Jetzt pausieren“ sofort, und du kannst es jederzeit rückgängig machen. Offene Positionen behalten ihre Stops.',
      free: 'Das kann ich nicht versprechen, und niemand Ehrliches kann es. Ich kann dir die Bilanz deiner Regel mit Kosten zeigen, neben dem Nichtstun.',
    },
    openLimits: 'Limits öffnen',
    pauseNow: 'Jetzt pausieren',
  },
  statement: {
    intro: 'Diese Erklärung gilt für den Prototyp des TM Mob Trading-Assistenten, ein Konzept mit simuliertem Broker.',
    target: 'Ziel',
    targetBody:
      'WCAG 2.2, Stufe AA, auf Englisch, Polnisch und Deutsch, bei 1440 und 375 CSS-Pixeln Breite, in beiden Themes.',
    tested: 'Wie getestet wird',
    testedBody:
      'axe-core prüft jeden Screen und jeden Zustand in der CI. Tastatur-Tests gehen Einrichtung, Absicht, Eingriff, Verlust und Entzug durch. Dazu kommt eine Prüfung der Struktur: Landmarks, Überschriften und die Namen aller Bedienelemente. Dialoge folgen den ARIA Authoring Practices.',
    gaps: 'Bekannte Lücken',
    gapList: [
      'Noch nicht mit Menschen getestet, die mit Screenreader, Braillezeile oder Sehbehinderung handeln. Automatische Prüfungen können sie nicht ersetzen.',
      'Noch nicht mit VoiceOver auf iOS oder TalkBack auf Android getestet.',
      'Der Replay-Chart hat eine einzeilige Textalternative. Die ganze Reihe gibt es noch nicht als Tabelle.',
    ],
    contact: 'Kontakt',
    contactBody: 'Melde eine Barriere über die Kontaktdaten auf pequ.dev.',
    prepared: 'Erstellt am 11. Dezember 2026, aktualisiert am 27. Dezember 2026.',
  },
  sim: {
    title: 'Simulation',
    note: 'Nicht Teil der App: Diese Buttons spielen den Markt und das Telefon, damit du alle Schritte durchgehen kannst.',
    time: (t) => `Simulierte Zeit: Di., 8. Dezember 2026, ${t} Uhr MEZ`,
    endShadow: 'Die zwei Wochen Schattenmodus beenden',
    skipDay: '24 Stunden überspringen',
    breakout: 'Regel löst aus: Ausbruch bei EUR/USD',
    bigTrade: 'Regel löst aus: GBP/USD mit 45\u00a0€ Risiko',
    dnd: 'Telefon auf „Nicht stören“',
    openNotification: 'Mitteilung öffnen',
    skipWindow: 'Zum Ende der Frist springen',
    slippage: 'Nächste Order: Kurs bewegt sich um 6 Pips',
    stale: 'Kurse werden nicht mehr aktualisiert',
    fresh: 'Kurse werden wieder aktualisiert',
    stop: 'Umkehr nach der EZB: Der Stop greift',
    target: 'Das Ziel wird erreicht',
    marginCall: 'Hauptkonto: Margin Call',
    restart: 'Neu starten',
    theme: 'Theme',
    themes: { wireframe: 'Wireframe', brand: 'Markenfarben' },
  },
  live: {
    paused: 'Pausiert. Keine neuen Trades.',
    resumed: 'Fortgesetzt.',
    intent: 'Neuer Trade-Vorschlag. Öffne ihn im Kontrollzentrum.',
    filled: 'Order ausgeführt.',
    closed: 'Position geschlossen.',
    target: 'Ziel erreicht. Position mit Gewinn geschlossen.',
    stopped: 'Ausgestoppt. Position mit Verlust geschlossen.',
    margin: 'Margin Call in deinem Hauptkonto.',
    'lapsed:unseen': 'Der Trade ist verfallen: Die Mitteilung wurde nicht geöffnet.',
    'lapsed:no-answer': 'Der Trade ist verfallen: keine Antwort.',
    'notice:too-much-risk': 'Ich habe einen Trade nicht gemacht: zu viel Risiko.',
    'notice:price-moved': 'Deine Order wurde nicht ausgeführt.',
    'notice:recheck': 'Ein Trade ist bei der Ausführung verfallen.',
    'notice:stale': 'Die Kurse werden nicht mehr aktualisiert. Neue Trades sind angehalten.',
  },
};

export const strings: Record<Locale, Strings> = { en, pl, de };

/** A host may ask for a language the prototype doesn't have (or not yet): English then, never a crash. */
export const localeOr = (asked: string): Locale => (Object.hasOwn(strings, asked) ? (asked as Locale) : 'en');
