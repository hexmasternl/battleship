import { TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { axe } from 'vitest-axe';
import { ship } from '../../../testing/game-views';
import { ShipView } from '../game-view';
import { PlacementBoard, ROTATE_TAP_MAX_MS, cellFromPoint, neighbour } from './placement-board';
import { Cell } from './placement-rules';

describe('PlacementBoard', () => {
  async function render(ships: readonly ShipView[] = [], readOnly = false) {
    const fixture = TestBed.createComponent(PlacementBoard);
    fixture.componentRef.setInput('ships', ships);
    fixture.componentRef.setInput('readOnly', readOnly);
    const activated: Cell[] = [];
    const shipsActivated: string[] = [];
    let cleared = 0;
    fixture.componentInstance.cellActivated.subscribe((cell) => activated.push(cell));
    fixture.componentInstance.shipActivated.subscribe((kind) => shipsActivated.push(kind));
    fixture.componentInstance.cleared.subscribe(() => cleared++);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const cell = (label: string) =>
      Array.from(host.querySelectorAll<HTMLButtonElement>('.placement-board__cell')).find((b) =>
        b.getAttribute('aria-label')?.startsWith(`${label},`),
      ) as HTMLButtonElement;
    return {
      fixture,
      host,
      cell,
      activated,
      shipsActivated,
      cleared: () => cleared,
    };
  }

  it('shows an empty 12 x 12 grid labelled A to L and 1 to 12', async () => {
    const { host } = await render();
    const headers = Array.from(host.querySelectorAll('[role="columnheader"]')).map((h) =>
      h.textContent?.trim(),
    );
    expect(headers).toEqual(['Row', ...'ABCDEFGHIJKL'.split('')]);
    const rows = Array.from(host.querySelectorAll('[role="rowheader"]')).map((h) =>
      h.textContent?.trim(),
    );
    expect(rows).toEqual(Array.from({ length: 12 }, (_, i) => String(i + 1)));
    expect(host.querySelectorAll('[role="gridcell"]').length).toBe(144);
    expect(host.querySelectorAll('.placement-board__ship').length).toBe(0);
  });

  it('names each cell by its coordinate and what lies on it', async () => {
    const { cell } = await render([ship('cruiser', 2, 3)]);
    expect(cell('A1').getAttribute('aria-label')).toBe('A1, empty');
    expect(cell('C4').getAttribute('aria-label')).toBe('C4, cruiser');
    expect(cell('E4').getAttribute('aria-label')).toBe('E4, cruiser');
    expect(cell('F4').getAttribute('aria-label')).toBe('F4, empty');
  });

  it('draws placed ships as their top views over the cells they cover', async () => {
    const { host } = await render([ship('cruiser', 2, 3), ship('destroyer', 0, 0, 'vertical')]);
    const ships = Array.from(host.querySelectorAll<HTMLElement>('.placement-board__ship'));
    expect(ships.map((s) => s.getAttribute('aria-label'))).toEqual([
      'Cruiser, C4 to E4, horizontal',
      'Destroyer, A1 to A2, vertical',
    ]);
    const slots = Array.from(host.querySelectorAll<HTMLElement>('.placement-board__slot'));
    expect(slots[0].style.gridColumn).toBe('4 / span 3');
    expect(slots[0].style.gridRow).toBe('5');
    expect(slots[1].style.gridColumn).toBe('2');
    expect(slots[1].style.gridRow).toBe('2 / span 2');
    expect(
      ships.map((s) => s.querySelector('battle-ship-top-view img')?.getAttribute('src')),
    ).toEqual(['ships/top/cruiser.svg', 'ships/top/destroyer-v.svg']);
    expect(host.querySelector('.bs-ship')).toBeNull();
  });

  it('draws the vertical cruiser bow down over B2 to B4', async () => {
    const { host } = await render([ship('cruiser', 1, 1, 'vertical')]);
    const slot = host.querySelector<HTMLElement>('.placement-board__slot') as HTMLElement;
    expect(slot.style.gridColumn).toBe('3');
    expect(slot.style.gridRow).toBe('3 / span 3');
    expect(slot.querySelector('.placement-board__ship')?.getAttribute('aria-label')).toBe(
      'Cruiser, B2 to B4, vertical',
    );
    expect(slot.querySelector('img')?.getAttribute('src')).toBe('ships/top/cruiser-v.svg');
  });

  it('switches to the vertical drawing after a rotation', async () => {
    const { fixture, host } = await render([ship('destroyer', 2, 3)]);
    const image = () => host.querySelector('.placement-board__slot img')?.getAttribute('src');
    expect(image()).toBe('ships/top/destroyer.svg');

    fixture.componentRef.setInput('ships', [ship('destroyer', 2, 3, 'vertical')]);
    await fixture.whenStable();
    expect(image()).toBe('ships/top/destroyer-v.svg');
    const slot = host.querySelector<HTMLElement>('.placement-board__slot') as HTMLElement;
    expect(slot.style.gridColumn).toBe('4');
    expect(slot.style.gridRow).toBe('5 / span 2');
    expect(slot.querySelector('.placement-board__ship')?.getAttribute('aria-label')).toBe(
      'Destroyer, C4 to C5, vertical',
    );
  });

  it('marks the active ship on its drawing', async () => {
    const { fixture, host } = await render([ship('cruiser', 2, 3), ship('destroyer', 0, 0)]);
    fixture.componentRef.setInput('activeKind', 'cruiser');
    await fixture.whenStable();
    const drawings = Array.from(host.querySelectorAll('battle-ship-top-view'));
    expect(drawings.map((d) => d.classList.contains('is-active'))).toEqual([true, false]);
    expect(host.querySelectorAll('.placement-board__ship')[0].getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('keeps one cell in the tab order and moves it with the arrow keys', async () => {
    const { fixture, cell } = await render();
    expect(cell('A1').tabIndex).toBe(0);
    expect(cell('B1').tabIndex).toBe(-1);

    cell('A1').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(cell('B1'));
    expect(cell('B1').tabIndex).toBe(0);
    expect(cell('A1').tabIndex).toBe(-1);
  });

  it('reports activated cells and ships, and Escape', async () => {
    const { host, cell, activated, shipsActivated, cleared } = await render([
      ship('cruiser', 2, 3),
    ]);
    cell('F6').click();
    (host.querySelector('.placement-board__ship') as HTMLButtonElement).click();
    host
      .querySelector('.bs-board')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(activated).toEqual([{ column: 5, row: 5 }]);
    expect(shipsActivated).toEqual(['cruiser']);
    expect(cleared()).toBe(1);
  });

  it('reports nothing while read only', async () => {
    const { host, cell, activated, shipsActivated } = await render([ship('cruiser', 2, 3)], true);
    cell('F6').click();
    (host.querySelector('.placement-board__ship') as HTMLButtonElement).click();
    expect(activated).toEqual([]);
    expect(shipsActivated).toEqual([]);
    expect(cell('F6').getAttribute('aria-disabled')).toBe('true');
  });

  describe('drop preview', () => {
    const preview = (host: HTMLElement) =>
      host.querySelector<HTMLElement>('battle-ship-top-view.placement-board__preview');

    it('shows the dragged ship as its top view in the valid state over a free position', async () => {
      const { fixture, host } = await render([ship('carrier', 0, 0)]);
      fixture.componentRef.setInput('preview', { ship: ship('submarine', 2, 5), valid: true });
      await fixture.whenStable();
      const drawing = preview(host) as HTMLElement;
      expect(drawing.classList).toContain('is-valid');
      expect(drawing.classList).not.toContain('is-invalid');
      expect(drawing.getAttribute('aria-hidden')).toBe('true');
      expect(drawing.querySelector('img')?.getAttribute('src')).toBe('ships/top/submarine.svg');
      expect(drawing.style.gridColumn).toBe('4 / span 3');
      expect(drawing.style.gridRow).toBe('7');
    });

    it('shows an overlapping position in the invalid state, with the hatch', async () => {
      const { fixture, host } = await render([ship('carrier', 0, 0)]);
      fixture.componentRef.setInput('preview', {
        ship: ship('battleship', 0, 0, 'vertical'),
        valid: false,
      });
      await fixture.whenStable();
      const drawing = preview(host) as HTMLElement;
      expect(drawing.classList).toContain('is-invalid');
      expect(drawing.classList).not.toContain('is-valid');
      expect(drawing.querySelector('img')?.getAttribute('src')).toBe('ships/top/battleship-v.svg');

      // The hatch is an `::after` of the drawing from the global styles, which component tests do
      // not load, and the test DOM does not compute pseudo-elements. So: the global stylesheet's
      // hatch rules must apply to this drawing, and to no valid one.
      const style = document.createElement('style');
      style.textContent = compile('src/styles/_game.scss').css;
      document.head.appendChild(style);
      try {
        const hatchedBy = (element: Element) =>
          Array.from((style.sheet as CSSStyleSheet).cssRules)
            .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule)
            .filter((rule) => rule.style.background.includes('repeating-linear-gradient'))
            .flatMap((rule) => rule.selectorText.split(','))
            .filter((selector) => selector.trim().endsWith('::after'))
            .some((selector) => element.matches(selector.trim().replace(/::after$/, '')));
        expect(hatchedBy(drawing)).toBe(true);

        fixture.componentRef.setInput('preview', { ship: ship('battleship', 5, 5), valid: true });
        await fixture.whenStable();
        expect(hatchedBy(preview(host) as HTMLElement)).toBe(false);
      } finally {
        style.remove();
      }
    });

    it('shows no preview without a drag', async () => {
      const { host } = await render([ship('carrier', 0, 0)]);
      expect(preview(host)).toBeNull();
    });
  });

  describe('rotate control', () => {
    async function renderActive(readOnly = false) {
      const rendered = await render([ship('cruiser', 2, 3), ship('destroyer', 0, 0)], readOnly);
      rendered.fixture.componentRef.setInput('activeKind', 'cruiser');
      await rendered.fixture.whenStable();
      let rotations = 0;
      rendered.fixture.componentInstance.rotateRequested.subscribe(() => rotations++);
      const rotate = () =>
        rendered.host.querySelector<HTMLButtonElement>('.placement-board__rotate');
      return { ...rendered, rotate, rotations: () => rotations };
    }

    afterEach(() => vi.useRealTimers());

    it('sits on the active ship only', async () => {
      const { host, rotate } = await renderActive();
      expect(host.querySelectorAll('.placement-board__rotate').length).toBe(1);
      expect(
        rotate()?.closest('.placement-board__slot')?.querySelector('.is-active'),
      ).not.toBeNull();
      expect(rotate()?.getAttribute('aria-label')).toBe('Rotate cruiser');
    });

    it('is absent while read only', async () => {
      const { rotate } = await renderActive(true);
      expect(rotate()).toBeNull();
    });

    it('requests a rotation on a tap and on keyboard activation', async () => {
      const { rotate, rotations } = await renderActive();
      rotate()?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      rotate()?.click();
      expect(rotations()).toBe(1);

      rotate()?.click();
      expect(rotations()).toBe(2);
    });

    it('does not rotate when the press is held', async () => {
      const { rotate, rotations } = await renderActive();
      vi.useFakeTimers({ toFake: ['Date'] });
      rotate()?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      vi.advanceTimersByTime(ROTATE_TAP_MAX_MS + 1);
      rotate()?.click();
      expect(rotations()).toBe(0);
    });

    it('does not rotate when the press turned into a drag', async () => {
      const { fixture, rotate, rotations } = await renderActive();
      const started: string[] = [];
      fixture.componentInstance.shipDragStarted.subscribe((s) => started.push(s.kind));
      rotate()?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      (fixture.componentInstance as unknown as { dragStarted(s: ShipView): void }).dragStarted(
        ship('cruiser', 2, 3),
      );
      rotate()?.click();
      expect(started).toEqual(['cruiser']);
      expect(rotations()).toBe(0);
    });
  });

  it('has no accessibility violations', async () => {
    const { host } = await render([ship('cruiser', 2, 3)]);
    document.body.appendChild(host);
    try {
      expect((await axe(host)).violations.map((v) => v.id)).toEqual([]);
    } finally {
      host.remove();
    }
  }, 20000);
});

describe('neighbour', () => {
  it('moves within the board and stops at its edges', () => {
    expect(neighbour({ column: 0, row: 0 }, 'ArrowLeft')).toEqual({ column: 0, row: 0 });
    expect(neighbour({ column: 0, row: 0 }, 'ArrowDown')).toEqual({ column: 0, row: 1 });
    expect(neighbour({ column: 4, row: 4 }, 'End')).toEqual({ column: 11, row: 4 });
    expect(neighbour({ column: 4, row: 4 }, 'Home', true)).toEqual({ column: 0, row: 0 });
    expect(neighbour({ column: 4, row: 4 }, 'a')).toBeNull();
  });
});

describe('cellFromPoint', () => {
  // Cells 20px wide with a 1px gap: A1 at (100, 50), L12 at (331, 281).
  const first = { left: 100, top: 50 };
  const last = { left: 331, top: 281, right: 351, bottom: 301 };

  it('finds the cell under a point', () => {
    expect(cellFromPoint({ x: 105, y: 55 }, first, last)).toEqual({ column: 0, row: 0 });
    expect(cellFromPoint({ x: 100 + 21 * 2 + 5, y: 50 + 21 * 3 + 5 }, first, last)).toEqual({
      column: 2,
      row: 3,
    });
    expect(cellFromPoint({ x: 350, y: 300 }, first, last)).toEqual({ column: 11, row: 11 });
  });

  it('answers null off the board', () => {
    expect(cellFromPoint({ x: 99, y: 55 }, first, last)).toBeNull();
    expect(cellFromPoint({ x: 105, y: 302 }, first, last)).toBeNull();
  });
});
