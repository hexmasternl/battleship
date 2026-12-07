import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Orientation, ShipKind } from '../game-view';

/** A placing state drawn on a ship's top view: a legal or an illegal position while dragging. */
export type ShipTopViewState = 'valid' | 'invalid';

/**
 * The path of a ship's top-view drawing (docs/design-system.md, section 8.4): bow to the right
 * when horizontal, bow down (`-v`) when vertical. Relative to `<base href>`.
 */
export function shipTopViewSrc(kind: ShipKind, orientation: Orientation): string {
  return `ships/top/${kind}${orientation === 'vertical' ? '-v' : ''}.svg`;
}

/**
 * A ship drawn as its top view, filling the box it is given. Each drawing keeps the ship's exact
 * footprint, so placed in the span of cells the ship covers it fits without distortion.
 *
 * Decorative: the image has an empty alt, since the control or cells around it name the ship.
 * The placing states (`.bs-ship-top.is-valid`, `.is-invalid`) are global, see styles/_game.scss.
 */
@Component({
  selector: 'battle-ship-top-view',
  imports: [NgOptimizedImage],
  template: `<img [ngSrc]="src()" fill alt="" />`,
  styles: `
    :host {
      position: relative;
      display: block;
      min-width: 0;
      min-height: 0;
    }
  `,
  host: {
    class: 'bs-ship-top',
    '[class.bs-ship-top--v]': "orientation() === 'vertical'",
    '[class.is-valid]': "state() === 'valid'",
    '[class.is-invalid]': "state() === 'invalid'",
  },
})
export class ShipTopView {
  readonly kind = input.required<ShipKind>();
  readonly orientation = input<Orientation>('horizontal');
  readonly state = input<ShipTopViewState | null>(null);

  protected readonly src = computed(() => shipTopViewSrc(this.kind(), this.orientation()));
}
