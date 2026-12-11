// src/axe.ts: axe-core on a rendered node, for the component tests. Rules that need real layout (colour contrast)
// can't run in happy-dom; the browser checks cover them.
import axe from 'axe-core';

export async function violations(node: Element): Promise<string[]> {
  const result = await axe.run(node, { rules: { 'color-contrast': { enabled: false } } });
  return result.violations.map((v) => `${v.id}: ${v.help}`);
}
