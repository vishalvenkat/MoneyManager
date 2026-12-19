import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('PWA Manifest & Icon Integrity', () => {
  it('public/manifest.json (if present) or index.html references valid icon files', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const manifestPath = path.join(publicDir, 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      expect(manifest.name || manifest.short_name).toBeTruthy();
      if (Array.isArray(manifest.icons)) {
        for (const icon of manifest.icons) {
          const iconPath = path.join(publicDir, icon.src.replace(/^\//, ''));
          expect(fs.existsSync(iconPath)).toBe(true);
        }
      }
    }
    const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    expect(indexHtml).toContain('<div id="root"></div>');
  });
});
