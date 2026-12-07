import { TestBed } from '@angular/core/testing';
import { Orientation, ShipKind } from '../game-view';
import { ShipTopView, ShipTopViewState, shipTopViewSrc } from './ship-top-view';

const KINDS: readonly ShipKind[] = ['carrier', 'battleship', 'cruiser', 'submarine', 'destroyer'];

describe('ShipTopView', () => {
  async function render(
    kind: ShipKind,
    orientation: Orientation = 'horizontal',
    state: ShipTopViewState | null = null,
  ) {
    const fixture = TestBed.createComponent(ShipTopView);
    fixture.componentRef.setInput('kind', kind);
    fixture.componentRef.setInput('orientation', orientation);
    fixture.componentRef.setInput('state', state);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    return { fixture, host, img: host.querySelector('img') as HTMLImageElement };
  }

  it('shows the horizontal drawing of every kind', async () => {
    for (const kind of KINDS) {
      const { img } = await render(kind);
      expect(img.getAttribute('src')).toBe(`ships/top/${kind}.svg`);
    }
  });

  it('shows the vertical drawing of every kind', async () => {
    for (const kind of KINDS) {
      const { host, img } = await render(kind, 'vertical');
      expect(img.getAttribute('src')).toBe(`ships/top/${kind}-v.svg`);
      expect(host.classList).toContain('bs-ship-top--v');
    }
  });

  it('switches the drawing when the orientation changes', async () => {
    const { fixture, host } = await render('cruiser');
    fixture.componentRef.setInput('orientation', 'vertical');
    await fixture.whenStable();
    expect(host.querySelector('img')?.getAttribute('src')).toBe('ships/top/cruiser-v.svg');
  });

  it('is decorative: the image has an empty alt', async () => {
    const { img } = await render('destroyer');
    expect(img.getAttribute('alt')).toBe('');
  });

  it('fills its box', async () => {
    const { img } = await render('destroyer');
    expect(img.style.position).toBe('absolute');
    expect(img.style.width).toBe('100%');
    expect(img.style.height).toBe('100%');
  });

  it('carries the placing state as a host class', async () => {
    const none = await render('submarine');
    expect(none.host.classList).toContain('bs-ship-top');
    expect(none.host.classList).not.toContain('is-valid');
    expect(none.host.classList).not.toContain('is-invalid');

    const valid = await render('submarine', 'horizontal', 'valid');
    expect(valid.host.classList).toContain('is-valid');
    expect(valid.host.classList).not.toContain('is-invalid');

    const invalid = await render('submarine', 'vertical', 'invalid');
    expect(invalid.host.classList).toContain('is-invalid');
    expect(invalid.host.classList).not.toContain('is-valid');
  });
});

describe('shipTopViewSrc', () => {
  it('maps a kind and orientation to its drawing', () => {
    expect(shipTopViewSrc('carrier', 'horizontal')).toBe('ships/top/carrier.svg');
    expect(shipTopViewSrc('carrier', 'vertical')).toBe('ships/top/carrier-v.svg');
  });
});
