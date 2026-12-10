import { describe, expect, it } from 'vitest';

import { normalizeBaseUrl } from './url';

const FALLBACK = 'http://localhost:8888';

describe('normalizeBaseUrl', () => {
  it('keeps a full URL and drops trailing slashes', () => {
    expect(normalizeBaseUrl('https://api.mfex-shell.com/', FALLBACK)).toBe(
      'https://api.mfex-shell.com'
    );
    expect(normalizeBaseUrl('http://localhost:8888', FALLBACK)).toBe(
      'http://localhost:8888'
    );
  });

  it('adds https to a bare host', () => {
    expect(normalizeBaseUrl('api.mfex-shell.com', FALLBACK)).toBe(
      'https://api.mfex-shell.com'
    );
    expect(normalizeBaseUrl('//api.mfex-shell.com/', FALLBACK)).toBe(
      'https://api.mfex-shell.com'
    );
  });

  it('adds http to a local host', () => {
    expect(normalizeBaseUrl('localhost:8888', FALLBACK)).toBe(
      'http://localhost:8888'
    );
  });

  it('falls back when unset or blank', () => {
    expect(normalizeBaseUrl(undefined, FALLBACK)).toBe(FALLBACK);
    expect(normalizeBaseUrl('  ', FALLBACK)).toBe(FALLBACK);
  });
});
