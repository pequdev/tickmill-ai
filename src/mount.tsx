// src/mount.tsx: the framework-agnostic entry for hosts on another React major (RFC-001 §5). The host hands over a
// DOM node; the remote renders into it with its own React 19 root and returns the unmount function. Calling mount
// again on the same node re-renders with the new props on the same root.
import { useEffect, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { Assistant } from './Assistant';
import { RELEASE } from './release';
import type { Mount, MountProps } from './types';

const roots = new WeakMap<HTMLElement, Root>();

// root.render() only schedules the render, so `mounted` is reported from an effect, once per mount.
function Mounted({ started, props }: { started: number; props: MountProps }) {
  const reported = useRef(false);
  useEffect(() => {
    if (reported.current) return;
    reported.current = true;
    props.onEvent?.({ type: 'mounted', release: RELEASE, ms: Math.round(performance.now() - started) });
  }, [props, started]);
  return <Assistant {...props} />;
}

export const mount: Mount = (el: HTMLElement, props: MountProps) => {
  let root = roots.get(el);
  if (!root) {
    root = createRoot(el);
    roots.set(el, root);
  }
  root.render(<Mounted started={performance.now()} props={props} />);
  return () => {
    roots.get(el)?.unmount();
    roots.delete(el);
  };
};

export default mount;
