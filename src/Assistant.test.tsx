// Component tests: every screen and dialog renders with named controls and no axe violations (colour contrast runs
// in the browser test, scripts/consumers.mjs). Rendered through mount(), the way a host renders it.

import { afterEach, describe, expect, test } from '@rstest/core';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';

import { Assistant } from './Assistant';
import { violations } from './axe';
import { strings } from './strings';
import type { Locale } from './types';

afterEach(cleanup);
const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};

describe.each(['en', 'pl', 'de'] as Locale[])('%s', (locale) => {
  const t = strings[locale];

  test('says it is a concept before anything else', () => {
    const { container } = render(<Assistant locale={locale} />);
    expect(container.querySelector('.tm-head')?.textContent).toContain(t.concept);
    expect(container.querySelector('.tm')?.getAttribute('lang')).toBe(locale);
  });

  test('setup screens: axe clean', async () => {
    const { container } = render(<Assistant locale={locale} />);
    expect(await violations(container)).toEqual([]);
    fireEvent.click(screen.getByLabelText(t.goals.options.plan));
    await click(t.next);
    expect(screen.getByRole('heading', { level: 2, name: t.screens.risk })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  test('control centre: Pause is the first control in the phone; axe clean', async () => {
    const { container } = render(<Assistant locale={locale} start="control" />);
    const phone = screen.getByRole('region', { name: t.frame });
    const first = within(phone).getAllByRole('button')[0];
    expect(first?.textContent).toBe(t.control.pause);
    expect(await violations(container)).toEqual([]);
  });

  test('intent sheet: a named modal dialog, focus inside, AI output labelled; axe clean', async () => {
    const { container } = render(<Assistant locale={locale} start="control" />);
    await click(t.sim.breakout);
    await click(t.sim.openNotification);
    const dialog = screen.getByRole('dialog', { name: t.intent.title.askFirst });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(within(dialog).getAllByRole('group', { name: t.aiLabel }).length).toBe(2);
    expect(within(dialog).getByText(t.warningFull(74).replaceAll('\u00a0', ' '))).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  test('loss: an alert dialog; then alerts, chat, activity and the statement: axe clean', async () => {
    const { container } = render(<Assistant locale={locale} start="control" />);
    await click(t.sim.breakout);
    await click(t.sim.openNotification);
    await click(t.intent.approve.askFirst);
    expect(screen.getByRole('heading', { level: 2, name: t.replay.title('EUR/USD') })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
    await click(t.sim.stop);
    const alert = screen.getByRole('alertdialog', { name: t.loss.title });
    expect(await violations(container)).toEqual([]);
    fireEvent.click(within(alert).getByRole('button', { name: t.loss.keep }));
    await click(t.sim.marginCall);
    for (const tab of ['errors', 'chat', 'activity', 'limits'] as const) {
      await click(new RegExp(`^${t.tabs[tab]}`));
      expect(await violations(container)).toEqual([]);
    }
    await click(t.statementLink);
    expect(screen.getByRole('heading', { level: 2, name: t.screens.statement })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });
});

test('a language the prototype does not have renders in English', () => {
  for (const asked of ['fr', 'toString']) {
    const { container } = render(<Assistant locale={asked as Locale} />);
    expect(container.querySelector('.tm')?.getAttribute('lang')).toBe('en');
    expect(container.querySelector('.tm-head')?.textContent).toContain(strings.en.concept);
    cleanup();
  }
});
