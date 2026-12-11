// src/release.ts: the release and contract this build was made with, injected by the bundler from package.json.
declare const __RELEASE__: string;
declare const __CONTRACT__: string;

export const RELEASE: string = typeof __RELEASE__ === 'string' ? __RELEASE__ : '0.0.0-dev';
export const CONTRACT: string = typeof __CONTRACT__ === 'string' ? __CONTRACT__ : '0.0.0-dev';
