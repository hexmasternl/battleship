import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import type { ShipSettling } from '../game-page/game-page.store';
import { ShipKind, ShipView } from '../game-view';
import { ShipTopView } from '../ship-top-view/ship-top-view';
import { Point, ShipDragStart, grabIndexAt } from './placement-drag';
import {
  BOARD_SIZE,
  Cell,
  cellLabel,
  cellsOf,
  columnLabel,
  nameOf,
  rowLabel,
} from './placement-rules';

/** A ship shown while it is dragged over the board, and whether it may be dropped there. */
export interface PlacementPreview {
  readonly ship: ShipView;
  readonly valid: boolean;
}

/**
 * How long a press on the rotate control may last and still count as a tap. A longer press is a
 * hold, which belongs to dragging the ship, not to rotating it.
 */
export const ROTATE_TAP_MAX_MS = 500;

/** The id of the board's drop list, which the ship list connects to. */
export const PLACEMENT_BOARD_DROP_LIST = 'placement-board';

const INDEXES = Array.from({ length: BOARD_SIZE }, (_, i) => i);
const key = (cell: Cell) => `${cell.column}-${cell.row}`;

/** The grid lines a ship covers, clipped to the board; the tracks start after the header. */
export function gridArea(ship: ShipView): { column: string; row: string } {
  const cells = cellsOf(ship).filter(
    (c) => c.column >= 0 && c.column < BOARD_SIZE && c.row >= 0 && c.row < BOARD_SIZE,
  );
  const first = cells[0] ?? { column: 0, row: 0 };
  const span = Math.max(cells.length, 1);
  return ship.orientation === 'horizontal'
    ? { column: `${first.column + 2} / span ${span}`, row: `${first.row + 2}` }
    : { column: `${first.column + 2}`, row: `${first.row + 2} / span ${span}` };
}

/**
 * The caller's board during placement: a 12 x 12 `.bs-board` with A-L / 1-12 labels and the placed
 * ships on top. Presentational: it shows what it is given and reports what the player does.
 *
 * The cells form an ARIA grid with a roving tab stop: one cell is in the tab order, the arrow keys,
 * Home and End move between cells, and Enter or Space activates the focused cell. Every cell names
 * its coordinate and what lies on it ("C4, empty", "C4, cruiser").
 */
@Component({
  selector: 'battle-placement-board',
  imports: [CdkDrag, CdkDropList, MatIconModule, ShipTopView],
  templateUrl: './placement-board.html',
  styleUrl: './placement-board.scss',
  host: { '(keydown.escape)': 'cleared.emit()' },
})
export class PlacementBoard {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly ships = input.required<readonly ShipView[]>();
  readonly activeKind = input<ShipKind | null>(null);
  readonly preview = input<PlacementPreview | null>(null);
  /** After ready: nothing can be selected, moved or placed. */
  readonly readOnly = input(false);
  /**
   * The ship whose last accepted placement, move or rotation is to settle: it plays the placed
   * animation once per `seq`. `null` on a freshly loaded board, where every ship is at rest.
   */
  readonly settling = input<ShipSettling | null>(null);

  /** A cell was activated (click, tap, Enter or Space). */
  readonly cellActivated = output<Cell>();
  /** A placed ship was activated. */
  readonly shipActivated = output<ShipKind>();
  /** Escape was pressed: the active ship is to be cleared. */
  readonly cleared = output<void>();
  /** A placed ship started to be dragged. */
  readonly shipDragStarted = output<ShipDragStart>();
  /** The pointer moved during a drag of a placed ship (viewport coordinates). */
  readonly dragMoved = output<Point>();
  /** A drag of a placed ship ended. */
  readonly dragEnded = output<void>();
  /** The rotate control on the active ship was tapped (not held, not dragged). */
  readonly rotateRequested = output<void>();

  protected readonly dropListId = PLACEMENT_BOARD_DROP_LIST;
  /**
   * The cell of the ship the pointer went down on. Read when the drag starts, when the ship is
   * already hidden behind the drag preview and can no longer be measured. Not rendered.
   */
  #grabIndex = 0;
  /**
   * When the pointer went down on the rotate control, and whether the ship was dragged since. A
   * hold or a drag that starts on the control moves the ship and must not rotate it on release.
   * Not rendered.
   */
  #rotatePressedAt: number | null = null;
  #draggedSincePress = false;

  /** The cell that holds the roving tab stop. UI state of this component only. */
  protected readonly focused = signal<Cell>({ column: 0, row: 0 });

  protected readonly columns = INDEXES.map((column) => columnLabel(column));

  readonly #occupants = computed(() => {
    const occupants = new Map<string, ShipKind>();
    for (const ship of this.ships()) {
      for (const cell of cellsOf(ship)) occupants.set(key(cell), ship.kind);
    }
    return occupants;
  });

  protected readonly rows = computed(() => {
    const occupants = this.#occupants();
    const focused = key(this.focused());
    return INDEXES.map((row) => ({
      label: rowLabel(row),
      cells: INDEXES.map((column) => {
        const cell = { column, row };
        const occupant = occupants.get(key(cell));
        return {
          cell,
          key: key(cell),
          tabStop: key(cell) === focused,
          label: `${cellLabel(cell)}, ${occupant === undefined ? 'empty' : nameOf(occupant).toLowerCase()}`,
        };
      }),
    }));
  });

  /**
   * The last settle `seq` of every ship that settled while this board was shown. A ship's drawing
   * is keyed by it (see the template), so a new `seq` re-creates that ship's drawing alone, and a
   * ship that stops settling keeps its key and its drawing.
   */
  readonly #settleSeqs = linkedSignal<ShipSettling | null, ReadonlyMap<ShipKind, number>>({
    source: this.settling,
    computation: (settling, previous) => {
      const seqs = previous?.value ?? new Map<ShipKind, number>();
      return settling === null ? seqs : new Map(seqs).set(settling.kind, settling.seq);
    },
  });

  protected readonly placedShips = computed(() => {
    const seqs = this.#settleSeqs();
    const settlingKind = this.settling()?.kind ?? null;
    return this.ships().map((ship) => {
      const cells = cellsOf(ship);
      return {
        kind: ship.kind,
        ship,
        area: gridArea(ship),
        settleKey: `${ship.kind}-${seqs.get(ship.kind) ?? 0}`,
        settling: ship.kind === settlingKind,
        active: ship.kind === this.activeKind(),
        rotateLabel: `Rotate ${nameOf(ship.kind).toLowerCase()}`,
        label: `${nameOf(ship.kind)}, ${cellLabel(cells[0])} to ${cellLabel(cells[cells.length - 1])}, ${ship.orientation}`,
      };
    });
  });

  protected readonly previewShip = computed(() => {
    const preview = this.preview();
    if (preview === null) return null;
    return {
      kind: preview.ship.kind,
      orientation: preview.ship.orientation,
      area: gridArea(preview.ship),
      state: preview.valid ? ('valid' as const) : ('invalid' as const),
    };
  });

  /** The cell under a viewport point, or `null` when the point is not over a cell. */
  cellAt(point: { readonly x: number; readonly y: number }): Cell | null {
    const first = this.#cellElement({ column: 0, row: 0 })?.getBoundingClientRect();
    const last = this.#cellElement({
      column: BOARD_SIZE - 1,
      row: BOARD_SIZE - 1,
    })?.getBoundingClientRect();
    if (first === undefined || last === undefined) return null;
    return cellFromPoint(point, first, last);
  }

  protected activate(cell: Cell): void {
    this.focused.set(cell);
    if (!this.readOnly()) this.cellActivated.emit(cell);
  }

  protected activateShip(kind: ShipKind): void {
    if (!this.readOnly()) this.shipActivated.emit(kind);
  }

  protected grabbed(event: PointerEvent, ship: ShipView): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.#grabIndex = grabIndexAt(
      { x: event.clientX, y: event.clientY },
      rect,
      cellsOf(ship).length,
      ship.orientation,
    );
  }

  protected rotatePressed(): void {
    this.#rotatePressedAt = Date.now();
    this.#draggedSincePress = false;
  }

  /**
   * A tap on the rotate control rotates the ship. A press held longer than a tap, or one that
   * turned into a drag, does not. Keyboard activation (no pointer press) always rotates.
   */
  protected rotateClicked(): void {
    const pressedAt = this.#rotatePressedAt;
    const dragged = this.#draggedSincePress;
    this.#rotatePressedAt = null;
    this.#draggedSincePress = false;
    if (this.readOnly() || dragged) return;
    if (pressedAt !== null && Date.now() - pressedAt > ROTATE_TAP_MAX_MS) return;
    this.rotateRequested.emit();
  }

  protected dragStarted(ship: ShipView): void {
    this.#draggedSincePress = true;
    this.shipDragStarted.emit({
      kind: ship.kind,
      orientation: ship.orientation,
      grabIndex: this.#grabIndex,
    });
  }

  protected move(event: KeyboardEvent, cell: Cell): void {
    const next = neighbour(cell, event.key, event.ctrlKey);
    if (next === null) return;
    event.preventDefault();
    this.focused.set(next);
    this.#cellElement(next)?.focus();
  }

  #cellElement(cell: Cell): HTMLElement | null {
    return this.#host.querySelector<HTMLElement>(`[data-cell="${key(cell)}"]`);
  }
}

/** The cell a key moves the focus to from `cell`, or `null` for keys that do not move it. */
export function neighbour(cell: Cell, keyName: string, ctrl = false): Cell | null {
  const clamp = (n: number) => Math.min(Math.max(n, 0), BOARD_SIZE - 1);
  switch (keyName) {
    case 'ArrowLeft':
      return { ...cell, column: clamp(cell.column - 1) };
    case 'ArrowRight':
      return { ...cell, column: clamp(cell.column + 1) };
    case 'ArrowUp':
      return { ...cell, row: clamp(cell.row - 1) };
    case 'ArrowDown':
      return { ...cell, row: clamp(cell.row + 1) };
    case 'Home':
      return ctrl ? { column: 0, row: 0 } : { ...cell, column: 0 };
    case 'End':
      return ctrl
        ? { column: BOARD_SIZE - 1, row: BOARD_SIZE - 1 }
        : { ...cell, column: BOARD_SIZE - 1 };
    default:
      return null;
  }
}

/**
 * The cell under a point, given the rectangles of the first (A1) and last (L12) cells. The pitch
 * is measured from the rendered board, so it follows the responsive layout and the grid gaps.
 */
export function cellFromPoint(
  point: { readonly x: number; readonly y: number },
  first: Pick<DOMRect, 'left' | 'top'>,
  last: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>,
): Cell | null {
  if (point.x < first.left || point.y < first.top || point.x > last.right || point.y > last.bottom)
    return null;
  const pitchX = (last.left - first.left) / (BOARD_SIZE - 1);
  const pitchY = (last.top - first.top) / (BOARD_SIZE - 1);
  if (pitchX <= 0 || pitchY <= 0) return null;
  const clamp = (n: number) => Math.min(Math.max(n, 0), BOARD_SIZE - 1);
  return {
    column: clamp(Math.floor((point.x - first.left) / pitchX)),
    row: clamp(Math.floor((point.y - first.top) / pitchY)),
  };
}
