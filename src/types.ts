// src/types.ts: the contract between a host and the TM Mob assistant prototype (RFC-001 §5). Contract 1.1.0.
// A breaking change bumps `contract` in package.json (major); an addition bumps its minor.
export type Locale = 'en' | 'pl' | 'de';
export type Scenario = 'example';
export type ThemeName = 'wireframe' | 'brand';
export type Screen =
  | 'goals'
  | 'risk'
  | 'limits'
  | 'shadow'
  | 'control'
  | 'replay'
  | 'position'
  | 'activity'
  | 'chat'
  | 'errors'
  | 'statement';
export type Level = 'watch' | 'suggest' | 'askFirst' | 'withinLimits';

export type AssistantEvent =
  | { type: 'mounted'; release: string; ms: number }
  | { type: 'screen'; screen: Screen }
  | { type: 'level'; level: Level; mode: 'active' | 'paused' | 'off' }
  | { type: 'intent'; status: string; symbol: string }
  | { type: 'error'; message: string };

export interface AssistantProps {
  /** A language outside this list renders in English (since 1.1). */
  locale: Locale;
  /** The example client is the only scenario in contract 1.x. */
  scenario?: Scenario;
  theme?: ThemeName;
  /** `setup` (default) starts at the goals step; `control` at the control centre after setup and shadow review. */
  start?: 'setup' | 'control';
  /** Shows the simulation panel that drives the market. Default true. */
  simulation?: boolean;
  onEvent?: (event: AssistantEvent) => void;
}

export type MountProps = AssistantProps;
export type Unmount = () => void;
export type Mount = (el: HTMLElement, props: MountProps) => Unmount;
