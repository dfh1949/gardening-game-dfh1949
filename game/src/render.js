// Drawing only: the garden's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Everything is drawn with canvas paths — no images, no network. Plants are drawn
// per crop and per growth stage, so a bed reads at a glance.

import { BEDS, FIELD, FONT, MOISTURE, PALETTE, POND, SEASON_NAMES, UI } from './config.js';
import { CROP_ORDER, CROPS, cropReady, cropStage, sellPrice } from './crops.js';
import { calendarDays, dayInSeason, seasonName, seasonOf } from './seasons.js';
import { TOOL_HARVEST, TOOL_PLANT, TOOL_SHOVEL, TOOL_WATER } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SUMMARY = 'summary';
export const SCREEN_YEAR = 'year';

const TOOL_LABELS = [
  { tool: TOOL_PLANT, name: 'Plant seeds', key: 'Q', glyph: '🌱' },
  { tool: TOOL_WATER, name: 'Watering can', key: 'W', glyph: '💧' },
  { tool: TOOL_HARVEST, name: 'Harvest hand', key: 'H', glyph: '✋' },
  { tool: TOOL_SHOVEL, name: 'Shovel', key: 'X', glyph: '🪓' },
];

function roundRect(context, x, y, w, h, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

function leaf(context, x, y, size, angle, color) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(0, -size / 2, size / 2.4, size / 2, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** One plant, drawn at (x, y) — the soil line — with the given height scale. */
function drawPlant(context, crop, stageId, grown, x, y, s) {
  const c = CROPS[crop];
  context.strokeStyle = PALETTE.stem;
  context.fillStyle = PALETTE.leaf;
  context.lineWidth = 3 * s;
  if (stageId === 'seed') {
    context.fillStyle = '#5d3d24';
    for (const dx of [-14, 0, 14]) ellipse(context, x + dx * s, y - 4 * s, 4 * s, 3 * s);
    return;
  }
  if (stageId === 'sprout') {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x, y - 16 * s);
    context.stroke();
    leaf(context, x - 4 * s, y - 14 * s, 14 * s, -0.9, c.leaf);
    leaf(context, x + 4 * s, y - 14 * s, 14 * s, 0.9, c.leaf);
    return;
  }
  if (stageId === 'growing') {
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(x + 3 * s, y - 20 * s, x, y - 34 * s);
    context.stroke();
    leaf(context, x - 8 * s, y - 18 * s, 18 * s, -1.1, c.leaf);
    leaf(context, x + 8 * s, y - 24 * s, 18 * s, 1.1, c.leaf);
    leaf(context, x - 6 * s, y - 32 * s, 14 * s, -0.6, PALETTE.leafDark);
    if (crop === 'tomato') {
      context.fillStyle = '#7cb35c';
      ellipse(context, x - 10 * s, y - 26 * s, 5 * s, 5 * s);
      ellipse(context, x + 10 * s, y - 20 * s, 5 * s, 5 * s);
    }
    if (crop === 'sunflower') {
      context.fillStyle = PALETTE.sunflower;
      ellipse(context, x, y - 38 * s, 7 * s, 7 * s);
    }
    return;
  }
  // Mature: the full plant, with its fruit on show.
  if (crop === 'radish') {
    leaf(context, x - 10 * s, y - 26 * s, 22 * s, -0.8, c.leaf);
    leaf(context, x + 10 * s, y - 26 * s, 22 * s, 0.8, c.leaf);
    leaf(context, x, y - 32 * s, 20 * s, 0, PALETTE.leafDark);
    context.fillStyle = c.root;
    ellipse(context, x, y - 6 * s, 13 * s, 13 * s);
    context.fillStyle = '#f2d8d8';
    ellipse(context, x - 4 * s, y - 10 * s, 4 * s, 3 * s);
  } else if (crop === 'sunflower') {
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(x + 4 * s, y - 30 * s, x, y - 52 * s);
    context.stroke();
    leaf(context, x - 10 * s, y - 26 * s, 20 * s, -1.0, c.leaf);
    leaf(context, x + 10 * s, y - 34 * s, 20 * s, 1.0, c.leaf);
    for (let petal = 0; petal < 10; petal += 1) {
      const angle = (petal / 10) * Math.PI * 2;
      leaf(context, x + Math.cos(angle) * 14 * s, y - 56 * s + Math.sin(angle) * 14 * s, 16 * s, angle + Math.PI / 2, PALETTE.petal);
    }
    context.fillStyle = '#6b4a2f';
    ellipse(context, x, y - 56 * s, 11 * s, 11 * s);
  } else if (crop === 'tomato') {
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(x - 4 * s, y - 24 * s, x, y - 40 * s);
    context.stroke();
    leaf(context, x - 12 * s, y - 20 * s, 22 * s, -1.0, c.leaf);
    leaf(context, x + 12 * s, y - 26 * s, 22 * s, 1.0, c.leaf);
    leaf(context, x - 8 * s, y - 38 * s, 16 * s, -0.5, PALETTE.leafDark);
    context.fillStyle = c.root;
    ellipse(context, x - 12 * s, y - 30 * s, 8 * s, 8 * s);
    ellipse(context, x + 12 * s, y - 24 * s, 8 * s, 8 * s);
    ellipse(context, x, y - 40 * s, 8 * s, 8 * s);
  } else {
    // Pumpkin: low vine and one big fruit.
    context.beginPath();
    context.moveTo(x - 24 * s, y);
    context.quadraticCurveTo(x, y - 14 * s, x + 24 * s, y);
    context.stroke();
    leaf(context, x - 18 * s, y - 8 * s, 16 * s, -0.7, c.leaf);
    leaf(context, x + 16 * s, y - 10 * s, 16 * s, 0.7, PALETTE.leafDark);
    context.fillStyle = c.root;
    ellipse(context, x, y - 8 * s, 18 * s, 14 * s);
    context.strokeStyle = '#c96a12';
    context.lineWidth = 2 * s;
    context.beginPath();
    context.moveTo(x - 6 * s, y - 20 * s);
    context.quadraticCurveTo(x - 8 * s, y - 8 * s, x - 6 * s, y + 2 * s);
    context.moveTo(x + 6 * s, y - 20 * s);
    context.quadraticCurveTo(x + 8 * s, y - 8 * s, x + 6 * s, y + 2 * s);
    context.stroke();
    context.strokeStyle = PALETTE.stem;
  }
  void grown;
}

/** A weed tuft: spiky and clearly not a crop. */
function drawWeed(context, x, y, s) {
  context.strokeStyle = '#5c8a3c';
  context.lineWidth = 3 * s;
  for (const [dx, h, tilt] of [[-12, 22, -0.5], [-4, 30, -0.15], [4, 28, 0.2], [12, 20, 0.5]]) {
    context.beginPath();
    context.moveTo(x + dx * s, y);
    context.quadraticCurveTo(x + (dx + tilt * 20) * s, y - h * 0.6 * s, x + (dx + tilt * 30) * s, y - h * s);
    context.stroke();
  }
}

/** The tool in hand, drawn at the pointer. */
function drawToolCursor(context, tool, seed, x, y) {
  context.save();
  context.translate(x, y);
  if (tool === TOOL_WATER) {
    context.fillStyle = PALETTE.water;
    roundRect(context, -14, -8, 26, 18, 5);
    context.fill();
    context.fillStyle = PALETTE.waterDark;
    context.fillRect(10, -2, 14, 5);
    context.beginPath();
    context.moveTo(-14, -8);
    context.quadraticCurveTo(-22, -16, -12, -18);
    context.strokeStyle = PALETTE.waterDark;
    context.lineWidth = 3;
    context.stroke();
    context.fillStyle = '#bfe3f5';
    ellipse(context, 20, 4, 2, 4);
    ellipse(context, 24, 8, 2, 4);
  } else if (tool === TOOL_PLANT) {
    context.fillStyle = '#c9a86a';
    roundRect(context, -11, -14, 22, 28, 3);
    context.fill();
    context.fillStyle = '#8a5a35';
    context.fillRect(-11, -4, 22, 4);
    leaf(context, 0, -12, 12, -0.4, PALETTE.leaf);
    leaf(context, 2, -12, 12, 0.4, PALETTE.leaf);
    void seed;
  } else if (tool === TOOL_HARVEST) {
    context.fillStyle = '#a9743f';
    context.beginPath();
    context.moveTo(-13, -4);
    context.lineTo(13, -4);
    context.lineTo(9, 12);
    context.lineTo(-9, 12);
    context.closePath();
    context.fill();
    context.fillStyle = CROPS.tomato.root;
    ellipse(context, -5, -6, 5, 5);
    context.fillStyle = CROPS.pumpkin.root;
    ellipse(context, 6, -6, 5, 5);
  } else {
    context.fillStyle = '#9aa0a6';
    roundRect(context, -3, -18, 6, 26, 3);
    context.fill();
    context.beginPath();
    context.moveTo(-8, 8);
    context.lineTo(8, 8);
    context.lineTo(4, 20);
    context.lineTo(-4, 20);
    context.closePath();
    context.fill();
  }
  context.restore();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align = 'left', weight = '400') {
    const key = `${weight} ${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function panel(x, y, w, h, radius = 12) {
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, w, h, radius);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
  }

  function drawTopBar(state) {
    context.fillStyle = '#f7ecd2';
    context.fillRect(0, 0, FIELD.width, 64);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, 62, FIELD.width, 2);
    text('🌻 Sunpetal Acres', 18, 40, 28, PALETTE.ink, 'left', '700');
    text(`🪙 ${state.coins}`, 306, 40, 24, PALETTE.coinDark, 'left', '700');

    // The season calendar: a label cell, then one cell per day of the season.
    const season = seasonOf(state.day);
    const cal = UI.calendar;
    const labelW = 118;
    const cellW = (cal.w - labelW) / 7;
    context.fillStyle = '#2e3a26';
    roundRect(context, cal.x, cal.y, labelW, cal.h, 8);
    context.fill();
    text(SEASON_NAMES[season], cal.x + labelW / 2, cal.y + 19, 16, '#ffe9a8', 'center', '700');
    text(`Day ${dayInSeason(state.day)} / 7`, cal.x + labelW / 2, cal.y + 37, 13, '#ffffff', 'center');
    for (const [index, cell] of calendarDays(state.day).entries()) {
      const cx = cal.x + labelW + index * cellW;
      context.fillStyle = cell.today ? PALETTE.highlight : '#ffffff';
      roundRect(context, cx + 2, cal.y + 4, cellW - 4, cal.h - 8, 6);
      context.fill();
      context.strokeStyle = cell.today ? PALETTE.coinDark : '#d8c9a3';
      context.lineWidth = cell.today ? 2.5 : 1;
      context.stroke();
      text(String(cell.day), cx + cellW / 2, cal.y + 30, 17, PALETTE.ink, 'center', cell.today ? '700' : '400');
    }

    const weather = state.weather;
    text(`${weather.glyph} ${weather.name}`, 1262, 30, 20, PALETTE.ink, 'right', '700');
    text(`Day ${state.day} of 28`, 1262, 52, 14, PALETTE.muted, 'right');
  }

  function drawSeedPanel(state) {
    const p = UI.seedPanel;
    panel(p.x, p.y, p.w, p.h);
    text('Seeds', p.x + 14, p.y + 26, 19, PALETTE.ink, 'left', '700');
    text('click to plant', p.x + p.w - 12, p.y + 24, 12, PALETTE.muted, 'right');
    for (const [index, id] of CROP_ORDER.entries()) {
      const crop = CROPS[id];
      const row = {
        x: UI.seedRows.x,
        y: UI.seedRows.y + index * (UI.seedRows.h + UI.seedRows.gap),
        w: UI.seedRows.w,
        h: UI.seedRows.h,
      };
      const selected = state.tool === TOOL_PLANT && state.seed === id;
      context.fillStyle = selected ? '#fff3c4' : '#f3ead3';
      roundRect(context, row.x, row.y, row.w, row.h, 8);
      context.fill();
      if (selected) {
        context.strokeStyle = PALETTE.coinDark;
        context.lineWidth = 2.5;
        context.stroke();
      }
      context.fillStyle = crop.root;
      ellipse(context, row.x + 22, row.y + row.h / 2, 13, 13);
      text(crop.name, row.x + 42, row.y + 25, 16, PALETTE.ink, 'left', '700');
      text(`×${state.seeds[id]} seeds`, row.x + 42, row.y + 45, 12, PALETTE.muted);
      const buy = {
        x: row.x + row.w - UI.buyButton.w - 6,
        y: row.y + row.h / 2 - UI.buyButton.h / 2,
        w: UI.buyButton.w,
        h: UI.buyButton.h,
      };
      context.fillStyle = state.coins >= crop.seedPrice ? PALETTE.coin : '#c9bfa5';
      roundRect(context, buy.x, buy.y, buy.w, buy.h, 6);
      context.fill();
      text(`Buy ${crop.seedPrice}c`, buy.x + buy.w / 2, buy.y + 18, 12, '#ffffff', 'center', '700');
    }
  }

  function drawToolPanel(state) {
    const p = UI.toolPanel;
    panel(p.x, p.y, p.w, p.h);
    text('Tools', p.x + 14, p.y + 26, 19, PALETTE.ink, 'left', '700');
    for (const [index, tool] of TOOL_LABELS.entries()) {
      const row = {
        x: UI.toolRows.x,
        y: UI.toolRows.y + index * (UI.toolRows.h + UI.toolRows.gap),
        w: UI.toolRows.w,
        h: UI.toolRows.h,
      };
      const selected = state.tool === tool.tool;
      context.fillStyle = selected ? '#dbeafe' : '#f3ead3';
      roundRect(context, row.x, row.y, row.w, row.h, 8);
      context.fill();
      if (selected) {
        context.strokeStyle = PALETTE.waterDark;
        context.lineWidth = 2.5;
        context.stroke();
      }
      text(tool.glyph, row.x + 12, row.y + 27, 20, PALETTE.ink);
      text(tool.name, row.x + 42, row.y + 26, 14, PALETTE.ink, 'left', selected ? '700' : '400');
      let hint = `[${tool.key}]`;
      if (tool.tool === TOOL_WATER) hint = `${state.can}/6`;
      text(hint, row.x + row.w - 10, row.y + 27, 13, PALETTE.muted, 'right');
    }
    text('Arrows move · Enter uses tool', 20, 636, 13, PALETTE.ink);
    text('E End Day · B Sell · F Refill', 20, 656, 13, PALETTE.ink);
    text('1–4 seeds · Q/W/H/X tools', 20, 676, 13, PALETTE.ink);
  }

  function drawBed(state, index) {
    const col = index % BEDS.cols;
    const row = Math.floor(index / BEDS.cols);
    const x = BEDS.x + col * (BEDS.w + BEDS.gapX);
    const y = BEDS.y + row * (BEDS.h + BEDS.gapY);
    const bed = state.beds[index];
    const hovered = state.hover === index;

    context.fillStyle = hovered ? '#a9743f' : PALETTE.bedEdge;
    roundRect(context, x - 3, y - 3, BEDS.w + 6, BEDS.h + 6, 12);
    context.fill();
    context.fillStyle = PALETTE.soil;
    roundRect(context, x, y, BEDS.w, BEDS.h, 10);
    context.fill();
    context.fillStyle = PALETTE.soilLight;
    context.fillRect(x + 8, y + 8, BEDS.w - 16, 6);
    // Furrows.
    context.strokeStyle = 'rgba(93, 61, 36, 0.5)';
    context.lineWidth = 2;
    for (const fy of [y + 44, y + 78, y + 112]) {
      context.beginPath();
      context.moveTo(x + 10, fy);
      context.lineTo(x + BEDS.w - 10, fy);
      context.stroke();
    }

    const cx = x + BEDS.w / 2;
    const soilY = y + BEDS.h - 34;
    const crop = bed.crop ? CROPS[bed.crop] : null;
    const ready = crop ? cropReady(crop, bed.grown) : false;
    if (bed.weed) {
      drawWeed(context, cx - 30, soilY, 1);
      drawWeed(context, cx + 10, soilY - 4, 1.1);
      drawWeed(context, cx + 40, soilY, 0.9);
      text('weed!', cx, y + 22, 14, '#e8f5c8', 'center', '700');
    } else if (crop) {
      const stage = cropStage(crop, bed.grown);
      if (ready) {
        context.fillStyle = 'rgba(255, 217, 77, 0.35)';
        ellipse(context, cx, soilY - 20, 52, 40);
        text('✓ Ready!', cx, y + 22, 15, '#fff3c4', 'center', '700');
      } else {
        text(stage.name, cx, y + 22, 13, '#e8d9b8', 'center', '700');
      }
      drawPlant(context, bed.crop, stage.id, bed.grown, cx, soilY, 1);
    } else {
      text('empty', cx, y + BEDS.h / 2, 14, '#d9b98a', 'center');
    }

    // Moisture bar along the bottom of the bed.
    const barX = x + 10;
    const barY = y + BEDS.h - 16;
    const barW = BEDS.w - 20;
    context.fillStyle = 'rgba(0, 0, 0, 0.35)';
    roundRect(context, barX, barY, barW, 7, 3);
    context.fill();
    const fill = Math.max(0, bed.moisture / MOISTURE.full);
    context.fillStyle = fill < MOISTURE.growthFloor / MOISTURE.full ? '#e07b39' : PALETTE.water;
    if (fill > 0) {
      roundRect(context, barX, barY, barW * fill, 7, 3);
      context.fill();
    }
    if (crop && !ready && bed.moisture < MOISTURE.growthFloor) {
      text('dry — water me', cx, y + 40, 13, '#ffd9a8', 'center', '700');
    }
  }

  function drawPond(state) {
    const hovered = state.cursor.inside && state.cursor.x >= POND.x && state.cursor.x < POND.x + POND.w && state.cursor.y >= POND.y && state.cursor.y < POND.y + POND.h;
    context.fillStyle = hovered ? '#5fb3e8' : PALETTE.water;
    ellipse(context, POND.x + POND.w / 2, POND.y + POND.h / 2, POND.w / 2, POND.h / 2 - 2);
    context.fillStyle = '#8fd0f0';
    ellipse(context, POND.x + POND.w / 2 - 30, POND.y + POND.h / 2 - 6, 46, 10);
    text('💧 Pond — click to refill the can', POND.x + POND.w / 2, POND.y + POND.h / 2 + 5, 14, '#ffffff', 'center', '700');
  }

  function drawHarvestPanel(state) {
    const p = UI.harvestPanel;
    panel(p.x, p.y, p.w, p.h);
    text('Harvest basket', p.x + 14, p.y + 26, 19, PALETTE.ink, 'left', '700');
    const season = seasonOf(state.day);
    let total = 0;
    for (const [index, id] of CROP_ORDER.entries()) {
      const crop = CROPS[id];
      const row = {
        x: UI.harvestRows.x,
        y: UI.harvestRows.y + index * (UI.harvestRows.h + UI.harvestRows.gap),
        w: UI.harvestRows.w,
        h: UI.harvestRows.h,
      };
      context.fillStyle = '#f3ead3';
      roundRect(context, row.x, row.y, row.w, row.h, 7);
      context.fill();
      context.fillStyle = crop.root;
      ellipse(context, row.x + 16, row.y + row.h / 2, 9, 9);
      text(crop.plural, row.x + 32, row.y + 25, 15, PALETTE.ink, 'left', '700');
      const value = state.harvest[id] * sellPrice(crop, season);
      total += value;
      text(`×${state.harvest[id]}`, row.x + 120, row.y + 25, 15, PALETTE.ink, 'center', '700');
      text(`${value}c`, row.x + row.w - 10, row.y + 25, 15, PALETTE.coinDark, 'right', '700');
    }
    const sell = UI.sellButton;
    const hasAnything = Object.values(state.harvest).some((n) => n > 0);
    context.fillStyle = hasAnything ? PALETTE.coin : '#c9bfa5';
    roundRect(context, sell.x, sell.y, sell.w, sell.h, 10);
    context.fill();
    text(`Sell harvest — ${total}c  [B]`, sell.x + sell.w / 2, sell.y + 29, 17, '#ffffff', 'center', '700');
  }

  function drawSeasonPanel(state) {
    const p = UI.seasonPanel;
    panel(p.x, p.y, p.w, p.h);
    const season = seasonOf(state.day);
    text(`Season: ${SEASON_NAMES[season]}`, p.x + 14, p.y + 26, 17, PALETTE.ink, 'left', '700');
    const loved = CROP_ORDER.filter((id) => CROPS[id].growth[season] >= 1.5);
    const rich = CROP_ORDER.filter((id) => CROPS[id].price[season] >= 1.25);
    text(loved.length ? `Grows fast: ${loved.map((id) => CROPS[id].name).join(', ')}` : 'No crop grows fast now', p.x + 14, p.y + 52, 13, PALETTE.ink);
    text(rich.length ? `Best price: ${rich.map((id) => CROPS[id].name).join(', ')}` : 'Prices are steady', p.x + 14, p.y + 74, 13, PALETTE.ink);
    text(`Next: ${SEASON_NAMES[(season + 1) % 4]}`, p.x + 14, p.y + 96, 13, PALETTE.muted);
    text(`Year earned: ${state.yearEarned}c`, 1054, 512, 15, PALETTE.ink, 'left', '700');
    text(`Planted ${state.totalPlanted} · picked ${state.totalHarvested}`, 1054, 536, 13, PALETTE.muted);
    text('Goal: earn as much as you', 1054, 566, 13, PALETTE.muted);
    text('can in 28 days!', 1054, 584, 13, PALETTE.muted);
  }

  function drawEndDayButton(state) {
    const b = UI.endDayButton;
    context.fillStyle = PALETTE.leaf;
    roundRect(context, b.x, b.y, b.w, b.h, 12);
    context.fill();
    context.strokeStyle = PALETTE.leafDark;
    context.lineWidth = 2;
    context.stroke();
    text('🌙 End Day  [E]', b.x + b.w / 2, b.y + 28, 22, '#ffffff', 'center', '700');
    text(`Day ${state.day} → ${state.day + 1}`, b.x + b.w / 2, b.y + 52, 14, '#e8f5c8', 'center');
  }

  function drawHintBar(state) {
    const h = UI.hintBar;
    context.fillStyle = 'rgba(255, 248, 231, 0.9)';
    roundRect(context, h.x, h.y, h.w, h.h, 10);
    context.fill();
    const tool = TOOL_LABELS.find((t) => t.tool === state.tool);
    const seed = state.tool === TOOL_PLANT ? ` · planting ${CROPS[state.seed].name}` : '';
    text(`In hand: ${tool.glyph} ${tool.name}${seed}`, h.x + 14, h.y + 22, 15, PALETTE.ink, 'left', '700');
    const tip = state.tool === TOOL_WATER && state.can === 0
      ? 'Can is empty — click the pond!'
      : state.tool === TOOL_PLANT
        ? 'Click a bed to plant · click Buy for more seeds'
        : state.tool === TOOL_HARVEST
          ? 'Click a glowing crop to pick it'
          : state.tool === TOOL_SHOVEL
            ? 'Click a weed or a crop to clear it'
            : 'Click a dry bed to water it';
    text(tip, h.x + 14, h.y + 42, 13, PALETTE.muted);
  }

  function drawMessage(state) {
    if (!state.message || state.messageTime <= 0) return;
    const w = 460;
    const x = (FIELD.width - w) / 2;
    const y = 596;
    context.fillStyle = 'rgba(46, 58, 38, 0.92)';
    roundRect(context, x, y, w, 34, 17);
    context.fill();
    text(state.message, FIELD.width / 2, y + 23, 15, '#ffffff', 'center', '700');
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      context.globalAlpha = Math.max(0, p.life / p.max);
      context.fillStyle = p.color;
      ellipse(context, p.x, p.y, p.size, p.size);
    }
    context.globalAlpha = 1;
  }

  function drawOverlayPanel(title, lines, prompt) {
    context.fillStyle = 'rgba(20, 30, 18, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const w = 640;
    const h = 130 + lines.length * 34 + 60;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    panel(x, y, w, h, 16);
    text(title, FIELD.width / 2, y + 64, 40, PALETTE.ink, 'center', '700');
    for (const [index, line] of lines.entries()) {
      text(line, FIELD.width / 2, y + 118 + index * 34, 19, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + h - 28, 20, PALETTE.coinDark, 'center', '700');
  }

  function drawGarden(state) {
    // Sky and grass.
    const sky = context.createLinearGradient(0, 64, 0, FIELD.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.sky);
    context.fillStyle = sky;
    context.fillRect(0, 64, FIELD.width, FIELD.height - 64);
    context.fillStyle = PALETTE.grass;
    context.fillRect(212, 76, 842, 636);
    context.fillStyle = PALETTE.grassDark;
    for (let gx = 212; gx < 1054; gx += 46) {
      context.fillRect(gx, 76, 6, 636);
    }
    drawTopBar(state);
    for (let index = 0; index < state.beds.length; index += 1) drawBed(state, index);
    drawPond(state);
    drawSeedPanel(state);
    drawToolPanel(state);
    drawHarvestPanel(state);
    drawSeasonPanel(state);
    drawEndDayButton(state);
    drawHintBar(state);
    drawParticles(state);
    drawMessage(state);
    if (state.cursor.inside) {
      drawToolCursor(context, state.tool, state.seed, state.cursor.x, state.cursor.y);
    }
  }

  /** Paint one frame: the garden, then a panel for the screen the game is on. */
  function draw(garden, screen, best) {
    const state = garden.state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawGarden(state);
    if (screen === SCREEN_TITLE) {
      drawOverlayPanel('🌻 Sunpetal Acres', [
        'Plant seeds, water the beds, and pick your crops before the season turns.',
        'Radishes are fast, pumpkins are rich — plant what the season loves.',
        'Mouse or keyboard: arrows move, Enter uses the tool, E ends the day.',
        best > 0 ? `Best year so far: ${best} coins` : 'Your first year starts today.',
      ], 'Press Space or click to start');
    } else if (screen === SCREEN_PAUSED) {
      drawOverlayPanel('Paused', ['The garden will wait for you.'], 'Press P to keep gardening');
    } else if (screen === SCREEN_SUMMARY && state.summary) {
      const s = state.summary;
      const lines = [
        `${s.grew} crop${s.grew === 1 ? '' : 's'} grew overnight${s.thirsty ? ` · ${s.thirsty} bed${s.thirsty === 1 ? '' : 's'} stayed dry` : ''}.`,
        s.harvestLeft > 0 ? `${s.harvestLeft} crop${s.harvestLeft === 1 ? '' : 's'} waiting in your basket — sell them!` : 'Your basket is empty — plant and pick more.',
        s.seasonEnded ? `A new season begins: ${SEASON_NAMES[s.season]}! (+${s.gift} coins as a gift)` : `Tomorrow's weather: ${state.weather.glyph} ${state.weather.name}.`,
        `Coins: ${s.coins} · Year earned: ${state.yearEarned}`,
      ];
      drawOverlayPanel(`Day ${s.day} done`, lines, `Press Space to start Day ${s.day + 1}`);
    } else if (screen === SCREEN_YEAR) {
      drawOverlayPanel('🌻 Year complete!', [
        `You earned ${state.yearEarned} coins in 28 days.`,
        `Planted ${state.totalPlanted} seeds · picked ${state.totalHarvested} crops.`,
        best > 0 ? `Best year so far: ${best} coins` : '',
      ].filter(Boolean), 'Press Space to play another year');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view: () => view };
}

export { seasonName };
