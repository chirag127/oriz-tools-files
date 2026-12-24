import { afterEach, describe, expect, it, vi } from 'vitest';
import { emptyResume } from '../../src/lib/resume';
import { clear, load, STORAGE_KEY, save } from '../../src/lib/storage';

afterEach(() => vi.unstubAllGlobals());

describe('resume persistence', () => {
  it('keeps the editor usable when storage reads are denied', () => {
    vi.stubGlobal('localStorage', {
      getItem() {
        throw new Error('Storage denied');
      },
    });
    expect(load()).toBeNull();
  });

  it('reports unsuccessful writes without replacing the existing draft', () => {
    const previous = JSON.stringify(emptyResume());
    const values = new Map([[STORAGE_KEY, previous]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key),
      setItem() {
        throw new Error('Quota exceeded');
      },
    });
    const next = emptyResume();
    next.basics.name = 'Synthetic resume';
    expect(save(next)).toBe(false);
    expect(values.get(STORAGE_KEY)).toBe(previous);
  });

  it('reports failed resets and preserves the stored draft', () => {
    vi.stubGlobal('localStorage', {
      removeItem() {
        throw new Error('Storage denied');
      },
    });
    expect(clear()).toBe(false);
  });

  it('round-trips a draft and clears it only on successful writes', () => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });
    const draft = emptyResume();
    draft.basics.name = 'Synthetic resume';
    expect(save(draft)).toBe(true);
    expect(load()).toEqual(draft);
    expect(clear()).toBe(true);
    expect(load()).toBeNull();
  });
});
