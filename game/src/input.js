// Keyboard and pointer input. The whole interface is drawn on the canvas, so a click is
// mapped to a control here: a bed, a seed row, a buy button, a tool, the pond, the sell
// button or the End Day button. One-shot presses (confirm, pause, end day, sell) are queued
// as flags and taken once by the loop, so a press between two frames is never lost and
// never counted twice. Arrow keys move the bed cursor; Enter uses the selected tool on it.

import { BEDS, FIELD, POND, UI } from './config.js';
import { CROP_ORDER } from './crops.js';
import { TOOL_HARVEST, TOOL_PLANT, TOOL_SHOVEL, TOOL_WATER } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_END_DAY = 4;
export const ACTION_SELL = 8;
export const ACTION_REFILL = 16;

const LEFT = new Set(['ArrowLeft']);
const RIGHT = new Set(['ArrowRight']);
const UP = new Set(['ArrowUp']);
const DOWN = new Set(['ArrowDown']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const END_DAY = new Set(['KeyE']);
const SELL = new Set(['KeyB']);
const REFILL = new Set(['KeyF']);
const SEED_KEYS = new Map([['Digit1', 0], ['Digit2', 1], ['Digit3', 2], ['Digit4', 3]]);
const TOOL_KEYS = new Map([['KeyQ', TOOL_PLANT], ['KeyW', TOOL_WATER], ['KeyH', TOOL_HARVEST], ['KeyX', TOOL_SHOVEL]]);

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** Which bed, if any, the field point (x, y) is over. */
export function bedAt(x, y) {
  const col = Math.floor((x - BEDS.x) / (BEDS.w + BEDS.gapX));
  const row = Math.floor((y - BEDS.y) / (BEDS.h + BEDS.gapY));
  if (col < 0 || col >= BEDS.cols || row < 0 || row >= BEDS.rows) return -1;
  const localX = x - (BEDS.x + col * (BEDS.w + BEDS.gapX));
  const localY = y - (BEDS.y + row * (BEDS.h + BEDS.gapY));
  if (localX > BEDS.w || localY > BEDS.h) return -1;
  return row * BEDS.cols + col;
}

export function createInput(canvas, garden) {
  let actions = 0;
  let clicks = [];
  let left = false;
  let right = false;
  let up = false;
  let down = false;
  let pointer = { x: 0, y: 0, inside: false };
  let cursorMoved = false;

  /** Field coordinates of a pointer event, through the canvas's fit-to-window scale. */
  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  /** What a click at field point (x, y) means, or null when it hits nothing clickable. */
  function clickAt(x, y) {
    const bed = bedAt(x, y);
    if (bed >= 0) return { kind: 'bed', index: bed };
    if (inside(POND, x, y)) return { kind: 'pond' };
    if (inside(UI.endDayButton, x, y)) return { kind: 'endday' };
    if (inside(UI.sellButton, x, y)) return { kind: 'sell' };
    for (let index = 0; index < CROP_ORDER.length; index += 1) {
      const row = {
        x: UI.seedRows.x,
        y: UI.seedRows.y + index * (UI.seedRows.h + UI.seedRows.gap),
        w: UI.seedRows.w,
        h: UI.seedRows.h,
      };
      if (inside(row, x, y)) {
        const buy = {
          x: row.x + row.w - UI.buyButton.w - 6,
          y: row.y + row.h / 2 - UI.buyButton.h / 2,
          w: UI.buyButton.w,
          h: UI.buyButton.h,
        };
        if (inside(buy, x, y)) return { kind: 'buy', id: CROP_ORDER[index] };
        return { kind: 'seed', id: CROP_ORDER[index] };
      }
    }
    for (let index = 0; index < 4; index += 1) {
      const row = {
        x: UI.toolRows.x,
        y: UI.toolRows.y + index * (UI.toolRows.h + UI.toolRows.gap),
        w: UI.toolRows.w,
        h: UI.toolRows.h,
      };
      if (inside(row, x, y)) {
        return { kind: 'tool', tool: [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST, TOOL_SHOVEL][index] };
      }
    }
    return null;
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (UP.has(event.code)) up = true;
    else if (DOWN.has(event.code)) down = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (END_DAY.has(event.code)) {
      if (!event.repeat) actions |= ACTION_END_DAY;
    } else if (SELL.has(event.code)) {
      if (!event.repeat) actions |= ACTION_SELL;
    } else if (REFILL.has(event.code)) {
      if (!event.repeat) actions |= ACTION_REFILL;
    } else if (SEED_KEYS.has(event.code)) {
      garden.selectSeed(CROP_ORDER[SEED_KEYS.get(event.code)]);
    } else if (TOOL_KEYS.has(event.code)) {
      garden.selectTool(TOOL_KEYS.get(event.code));
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    up = false;
    down = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const at = toField(event);
    pointer = { x: at.x, y: at.y, inside: true };
    cursorMoved = true;
    garden.state.cursor = { x: at.x, y: at.y, inside: true };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = { x: 0, y: 0, inside: false };
    garden.state.cursor = { x: 0, y: 0, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    const at = toField(event);
    const click = clickAt(at.x, at.y);
    if (click) clicks.push(click);
    else actions |= ACTION_CONFIRM;
  });

  return {
    /** The pointer in field coordinates. */
    pointer() {
      return pointer;
    },
    /** The bed under the pointer, or -1. */
    hoverBed() {
      return pointer.inside ? bedAt(pointer.x, pointer.y) : -1;
    },
    /** Whether the pointer moved since the last call (for cursor redraws). */
    moved() {
      const was = cursorMoved;
      cursorMoved = false;
      return was;
    },
    /** -1/0/1 left-right and up-down from the held arrow keys. */
    direction() {
      return {
        x: (right ? 1 : 0) - (left ? 1 : 0),
        y: (down ? 1 : 0) - (up ? 1 : 0),
      };
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The clicks since the last call, in order. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
