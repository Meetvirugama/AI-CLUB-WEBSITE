import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isStaleChunkError, reloadForStaleChunk } from './staleChunk';

describe('stale chunk recovery', () => {
  beforeEach(() => sessionStorage.clear());

  it('recognises failed code-file imports, and nothing else', () => {
    expect(isStaleChunkError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/Admin-abc.js'))).toBe(true);
    expect(isStaleChunkError(new TypeError("Failed to load module script: Expected a JavaScript module script but the server responded with a MIME type of \"text/html\". Strict MIME type checking is enforced for module scripts per HTML spec. is not a valid JavaScript MIME type"))).toBe(true);
    expect(isStaleChunkError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isStaleChunkError(new TypeError("Cannot read properties of undefined (reading 'length')"))).toBe(false);
  });

  it('reloads once, not in a loop', () => {
    const reload = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, reload }, writable: true });
    expect(reloadForStaleChunk()).toBe(true);
    expect(reloadForStaleChunk()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
