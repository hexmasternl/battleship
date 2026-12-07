// Guards the global board recipe in `_game.scss`, which component tests never load.
import { compile } from 'sass';

/** The declarations of the first rule whose selector list contains exactly `selector`. */
function declarationsOf(css: string, selector: string): string {
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((s) => s.trim());
    if (selectors.includes(selector) && selectors.length === 1) return match[2];
  }
  throw new Error(`No rule for ${selector}`);
}

/** The body of the first block that starts with `header` (an at-rule), braces balanced. */
function blockOf(css: string, header: string): string {
  const start = css.indexOf(header);
  if (start < 0) throw new Error(`No block ${header}`);
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`Unbalanced block ${header}`);
}

const flat = (s: string) => s.replace(/\s+/g, ' ');

describe('game styles', () => {
  // `ng test` runs from the project root (src/Frontend).
  const css = compile('src/styles/_game.scss').css;

  it('keeps the board inside its container: its padding and border count in its width', () => {
    const board = declarationsOf(css, '.bs-board').replace(/\s+/g, ' ');
    expect(board).toContain('box-sizing: border-box');
    expect(board).toContain('width: min(100%, 520px)');
  });

  it('gives the board and its ship overlay the same tracks and padding', () => {
    const both = css.match(/\.bs-board,\s*\.bs-board__ships\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(both).toContain('grid-template-columns');
    expect(both).toContain('padding');
    const overlay = declarationsOf(css, '.bs-board__ships').replace(/\s+/g, ' ');
    expect(overlay).toContain('position: absolute');
    expect(overlay).toContain('inset: 0');
  });

  describe('top-view placing states', () => {
    it('draws the valid state as an accent drop-shadow on the image', () => {
      const valid = flat(declarationsOf(css, '.bs-ship-top.is-valid img'));
      expect(valid).toContain('filter: drop-shadow(0 0 2px var(--bs-color-placement-valid))');
      expect(valid).toContain('var(--bs-color-primary-400)');
    });

    it('draws the invalid state as a danger drop-shadow plus a hatch over the hull', () => {
      const invalid = flat(declarationsOf(css, '.bs-ship-top.is-invalid img'));
      expect(invalid).toContain('filter: drop-shadow(0 0 2px var(--bs-color-placement-invalid))');
      expect(invalid).toContain('var(--bs-color-danger-400)');

      const hatch = flat(declarationsOf(css, '.bs-ship-top.is-invalid::after'));
      expect(hatch).toMatch(/content: (""|'')/);
      expect(hatch).toContain('position: absolute');
      expect(hatch).toContain('repeating-linear-gradient(135deg');
      expect(hatch).toContain('var(--bs-color-danger-500)');
      expect(flat(declarationsOf(css, '.bs-ship-top--v.is-invalid::after'))).toContain(
        'inset: 3% 22%',
      );
    });

    it('marks the active ship with the accent outline and the primary glow', () => {
      const active = flat(declarationsOf(css, '.bs-ship-top.is-active'));
      expect(active).toContain('outline: var(--bs-focus-width) solid var(--bs-color-accent)');
      expect(active).toContain('box-shadow: var(--bs-glow-primary)');
    });

    it('settles a placed ship with a secondary glow and a slight scale, once', () => {
      const placed = flat(declarationsOf(css, '.bs-ship-top.is-placed img'));
      expect(placed).toContain(
        'animation: bs-ship-placed var(--bs-duration-slow) var(--bs-ease-emphasised)',
      );
      const keyframes = flat(blockOf(css, '@keyframes bs-ship-placed'));
      expect(keyframes).toMatch(/from \{[^}]*var\(--bs-color-secondary-500\)[^}]*scale\(1\.06\)/);
      expect(keyframes).toMatch(/to \{ filter: none; transform: scale\(1\); \}/);
    });

    it('shows a placed ship at rest at once under reduced motion', () => {
      const reduced = blockOf(css, '@media (prefers-reduced-motion: reduce)');
      expect(flat(declarationsOf(reduced, '.bs-ship-top.is-placed img'))).toContain(
        'animation: none',
      );
    });

    it('uses tokens only for colours', () => {
      const topView = css
        .split('}')
        .filter((rule) => rule.includes('.bs-ship-top') || rule.includes('from {'))
        .join('}');
      expect(topView).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    });
  });
});
