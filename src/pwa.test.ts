import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
const png = (f: string) => {
  const b = readFileSync(`public/${f}`);
  return { sig: b.subarray(1, 4).toString(), w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

describe('אייקון והתקנה', () => {
  it('ה-manifest מלא ובעברית', () => {
    for (const k of ['name', 'short_name', 'start_url', 'display', 'icons']) expect(m[k]).toBeTruthy();
    expect(m.lang).toBe('he');
    expect(m.dir).toBe('rtl');
  });
  it('כל אייקון קיים בגודל שהוכרז', () => {
    for (const i of m.icons.filter((x: { type: string }) => x.type === 'image/png')) {
      const [w] = i.sizes.split('x').map(Number);
      const p = png(i.src);
      expect(p.sig).toBe('PNG');
      expect([p.w, p.h]).toEqual([w, w]);
    }
  });
  it('יש 192 ו-512, ואייקון ניתן-להסוואה', () => {
    const sizes = m.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(m.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true);
  });
  it('האייקון בלי טקסט', () => {
    expect(readFileSync('public/icon.svg', 'utf8')).not.toMatch(/<text/);
  });
});
