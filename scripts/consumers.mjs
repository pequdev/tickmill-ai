// scripts/consumers.mjs: both consumers in the installed Chrome. Serves dist/ and dist-shell/, then for the React 19
// shell and the plain host, at 1440 and 375 wide, in English, Polish and German: the prototype renders, says it is a concept,
// no sideways scroll, axe (WCAG 2.2 AA with colour contrast) finds nothing. In the plain host it also walks the five
// journeys from the keyboard (setup, intent, override, loss, revoke) plus the error states, chat and the statement,
// with axe on every screen and dialog, in both themes. Screenshots go to out/consumers/. Needs `bun run build` and
// `bun run build:shell` first.
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

import { strings } from '../src/strings.ts';
import { serve } from './serve.mjs';

const PORT = Number(process.env.CONSUMERS_PORT ?? 3022);
const OUT = 'out/consumers';
const axeSource = await readFile('node_modules/axe-core/axe.min.js', 'utf8');
// Every label the journeys press, from the remote's own strings, so the test reads what the reader reads.
const labels = (t) => ({
  goalPlan: t.goals.options.plan,
  next: t.next,
  riskTitle: t.screens.risk,
  some: t.risk.experienceOptions.some,
  right: t.risk.leverageOptions.right,
  yes: t.risk.yes,
  limitsTitle: t.screens.limits,
  saveSetup: t.limits.saveSetup,
  controlTitle: t.screens.control,
  endShadow: t.sim.endShadow,
  shadowTitle: t.screens.shadow,
  confirm: t.shadow.confirm,
  pause: t.control.pause,
  breakout: t.sim.breakout,
  openNotification: t.sim.openNotification,
  pauseTimer: t.intent.pauseTimer,
  timerPaused: t.intent.paused,
  approve: t.intent.approve.askFirst,
  manage: t.replay.manage,
  newStop: t.position.newStop,
  moveStop: t.position.saveStop,
  stop: t.sim.stop,
  keep: t.loss.keep,
  suggestionsOnly: t.status.level.suggest,
  bigTrade: t.sim.bigTrade,
  marginCall: t.sim.marginCall,
  alerts: t.tabs.errors,
  chat: t.tabs.chat,
  askGold: t.chat.ask['more-gold'],
  aiLabel: t.aiLabel,
  activity: t.tabs.activity,
  statement: t.statementLink,
  control: t.tabs.control,
  revoke: t.control.revoke,
  revokeConfirm: t.control.revoke,
  off: t.status.off,
  restart: t.sim.restart,
});
const LABELS = { en: labels(strings.en), pl: labels(strings.pl), de: labels(strings.de) };

const server = await serve(PORT);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? 'chrome' });
await mkdir(OUT, { recursive: true });
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `: ${detail}` : ''}`);
  if (!ok) failures.push(name);
};
const axe = async (page, name) => {
  if ((await page.evaluate(() => typeof window.axe)) === 'undefined') await page.addScriptTag({ content: axeSource });
  const found = await page.evaluate(async () => {
    const r = await window.axe.run(document.querySelector('.tm'), {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      // The prototype lives inside a host's <main>; landmark rules belong to the host page.
      rules: { region: { enabled: false } },
    });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(' ')}`);
  });
  check(`${name}: axe clean`, found.length === 0, found.join(' | '));
};
const noScroll = async (page, name) => {
  const { scroll, inner } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  check(`${name}: no sideways scroll`, scroll <= inner, `scrollWidth ${scroll}, viewport ${inner}`);
};

// Keyboard helpers: focus by Tab until the active element matches, then press. Fails if it never gets there.
async function tabTo(page, matcher, max = 80) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const hit = await page.evaluate((m) => {
      const a = document.activeElement;
      if (!a) return false;
      const text = (a.getAttribute('aria-label') || a.textContent || '').trim();
      const label = a.id
        ? document.querySelector(`label[for="${a.id}"]`)?.textContent?.trim()
        : a.closest('label')?.textContent?.trim();
      return text === m || label === m || (label ?? '').startsWith(m) || text.startsWith(m);
    }, matcher);
    if (hit) return true;
  }
  throw new Error(`keyboard: never reached "${matcher}"`);
}
const press = async (page, matcher, key = 'Enter') => {
  await tabTo(page, matcher);
  await page.keyboard.press(key);
};
// A radio group is one Tab stop (APG): Tab into the group, then the arrows move and select.
async function pick(page, label, max = 80) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const inGroup = await page.evaluate((m) => {
      const a = document.activeElement;
      if (!(a instanceof HTMLInputElement) || a.type !== 'radio') return false;
      return [...(a.closest('fieldset')?.querySelectorAll('label') ?? [])].some((l) =>
        l.textContent?.trim().startsWith(m),
      );
    }, label);
    if (!inGroup) continue;
    for (let k = 0; k < 6; k++) {
      const on = await page.evaluate(
        (m) => document.activeElement?.closest('label')?.textContent?.trim().startsWith(m),
        label,
      );
      if (on) {
        await page.keyboard.press('Space');
        return;
      }
      await page.keyboard.press('ArrowDown');
    }
  }
  throw new Error(`keyboard: never selected "${label}"`);
}
const heading = (page) => page.locator('.tm-screen-title').textContent();

const cases = [];
for (const width of [1440, 375]) {
  for (const locale of ['en', 'pl', 'de']) {
    cases.push({ consumer: 'shell', width, locale, url: `/?locale=${locale}` });
    cases.push({ consumer: 'plain', width, locale, url: `/plain.html?locale=${locale}` });
  }
}

try {
  for (const c of cases) {
    const name = `${c.consumer} ${c.width} ${c.locale}`;
    const page = await browser.newPage({ viewport: { width: c.width, height: 900 } });
    const logs = [];
    page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
    await page.goto(`http://127.0.0.1:${PORT}${c.url}`);
    await page.locator('.tm-phone').waitFor();
    const lang = await page.locator('.tm').getAttribute('lang');
    check(`${name}: interface in ${c.locale}`, lang === c.locale, `lang=${lang}`);
    const concept = await page.locator('.tm-concept').textContent();
    check(`${name}: says it is a concept`, /Tickmill/.test(concept ?? ''), concept ?? '');
    await noScroll(page, name);
    await axe(page, `${name} goals`);
    if (c.consumer === 'plain') {
      const react = await page.evaluate(() => typeof window.React);
      const events = await page.locator('#events').textContent();
      check(`${name}: no React on the page`, react === 'undefined');
      check(`${name}: mounted reported`, (events ?? '').includes('"type":"mounted"'), events ?? '');
    }
    check(`${name}: no page errors`, logs.length === 0, logs.join(' | '));
    await page.screenshot({ path: `${OUT}/${c.consumer}-${c.width}-${c.locale}.png`, fullPage: true });
    await page.close();
  }

  // ---- The journeys, from the keyboard, in the plain host (en, pl and de, 1440 and 375) ----
  for (const [width, locale] of [
    [1440, 'en'],
    [375, 'en'],
    [1440, 'pl'],
    [1440, 'de'],
    [375, 'de'],
  ]) {
    const name = `journeys ${width} ${locale}`;
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const logs = [];
    page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
    await page.goto(`http://127.0.0.1:${PORT}/plain.html?locale=${locale}`);
    await page.locator('.tm-phone').waitFor();
    const L = LABELS[locale];

    // 1. Setup: goal, suitability, limits, shadow mode, review → Ask first
    await pick(page, L.goalPlan);
    await press(page, L.next);
    check(`${name}: step 2`, (await heading(page)) === L.riskTitle, await heading(page));
    await pick(page, L.some);
    await pick(page, L.right);
    await pick(page, L.yes);
    await axe(page, `${name} risk`);
    await press(page, L.next);
    check(`${name}: step 3, limits`, (await heading(page)) === L.limitsTitle, await heading(page));
    const worst = await page.locator('.tm-worst').textContent();
    check(`${name}: worst case €320 stated`, /320/.test(worst ?? ''), worst ?? '');
    await axe(page, `${name} limits`);
    await press(page, L.saveSetup);
    check(`${name}: shadow mode, control centre`, (await heading(page)) === L.controlTitle, await heading(page));
    await press(page, L.endShadow);
    check(`${name}: shadow review`, (await heading(page)) === L.shadowTitle, await heading(page));
    await axe(page, `${name} shadow review`);
    await press(page, L.confirm);
    // Pause first and 44 px, Revoke 44 px
    const sizes = await page.evaluate(() => {
      const b = [...document.querySelectorAll('.tm-phone .tm-big')].map((x) => x.getBoundingClientRect().height);
      const first = document.querySelector('.tm-phone .tm-body-wrap button')?.textContent;
      return { b, first };
    });
    check(`${name}: Pause first`, sizes.first === L.pause, sizes.first ?? '');
    check(
      `${name}: Pause and Revoke at least 44 px`,
      sizes.b.length >= 2 && sizes.b.every((h) => h >= 44),
      sizes.b.join(', '),
    );
    await axe(page, `${name} control centre`);

    // 2. Intent: the rule fires, the notification opens a dialog with focus inside, Tab stays inside, approve
    await press(page, L.breakout);
    await press(page, L.openNotification);
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    check(`${name}: focus moves into the intent sheet`, inside);
    for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
    const still = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    check(`${name}: focus is trapped in the sheet`, still);
    await axe(page, `${name} intent sheet`);
    await press(page, L.pauseTimer);
    const paused = await page.locator('.tm-countdown').textContent();
    check(`${name}: the timer can be paused (2.2.1)`, paused === L.timerPaused, paused ?? '');
    await press(page, L.approve);
    await page.locator('.tm-chart').waitFor();
    check(`${name}: replay after the fill`, /EUR\/USD/.test((await heading(page)) ?? ''), await heading(page));
    await axe(page, `${name} replay`);

    // 3. Override: manage, a stop too far is refused, a tighter one is set
    await press(page, L.manage);
    const stop = page.getByLabel(L.newStop);
    await stop.fill('1.0780');
    await press(page, L.moveStop);
    const refused = await page.locator('.tm-phone [role="status"].tm-error').textContent();
    check(`${name}: too-far stop refused with the numbers`, /30/.test(refused ?? ''), refused ?? '');
    await stop.fill(locale === 'en' ? '1.0825' : '1,0825');
    await press(page, L.moveStop);
    await axe(page, `${name} position`);

    // 4. Loss: the stop is hit, an alert dialog, step down to Suggest
    await press(page, L.stop);
    const alert = page.getByRole('alertdialog');
    await alert.waitFor();
    const alertFocus = await page.evaluate(() => !!document.activeElement?.closest('[role="alertdialog"]'));
    check(`${name}: focus moves into the loss dialog`, alertFocus);
    await axe(page, `${name} loss`);
    await press(page, L.keep);
    const status = await page.locator('.tm-bar span:last-child').textContent();
    check(`${name}: stepped down to suggestions only`, status === L.suggestionsOnly, status ?? '');

    // 5. Errors, chat, activity, statement
    await press(page, L.bigTrade);
    await press(page, L.marginCall);
    await press(page, L.alerts);
    const cards = await page.locator('.tm-phone .tm-card').count();
    check(`${name}: alerts board shows the refusal and the margin call`, cards >= 2, String(cards));
    await axe(page, `${name} alerts`);
    await press(page, L.chat);
    await press(page, L.askGold);
    const ai = await page.locator('.tm-chat [role="group"]').first().getAttribute('aria-label');
    check(`${name}: chat answer labelled as AI`, ai === L.aiLabel, ai ?? '');
    await axe(page, `${name} chat`);
    await press(page, L.activity);
    await axe(page, `${name} activity`);
    await press(page, L.statement);
    await axe(page, `${name} statement`);

    // 6. Revoke: from the control centre, a dialog; Escape closes it; then revoke for real
    await press(page, L.control);
    await press(page, L.revoke);
    await page.getByRole('dialog').waitFor();
    await axe(page, `${name} revoke`);
    await page.keyboard.press('Escape');
    const back = await page.evaluate(() => document.activeElement?.textContent);
    check(`${name}: Escape closes and focus returns to Revoke`, back === L.revoke, back ?? '');
    await press(page, L.revoke);
    await page.getByRole('dialog').waitFor();
    await press(page, L.revokeConfirm);
    check(`${name}: access revoked`, (await page.locator('.tm-bar span:last-child').textContent()) === L.off);

    // Brand theme on the control centre
    await press(page, L.restart);
    await page.goto(`http://127.0.0.1:${PORT}/plain.html?locale=${locale}&start=control&theme=brand`);
    await page.locator('.tm-phone').waitFor();
    await axe(page, `${name} brand theme`);
    await noScroll(page, name);
    check(`${name}: no page errors`, logs.length === 0, logs.join(' | '));
    await page.screenshot({ path: `${OUT}/journey-${width}-${locale}-brand.png`, fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(failures.length ? `consumers: ${failures.length} failed` : 'consumers: all checks pass');
process.exit(failures.length ? 1 : 0);
