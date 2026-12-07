// Boot and the one loop: clicks walk Zeph to the spot first, then the story answers.
// Dialogue, inventory selection and the four-stage puzzle live here; painting lives in
// render.js, the room in scene.js, the words in dialogue.js.
//
// ?seed=N is accepted and ignored (the scene is fixed); ?shot=start|play|end stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.
import { VIEW_W, VIEW_H, FLOOR_Y } from './scene.js';
import { hotspotAt, standPointFor, hotspotList } from './hotspots.js';
import { startingInventory, addItem, ITEMS, layoutInventory, STRIP_Y } from './inventory.js';
import { OPENING, miraLines, useLines, inspectLines } from './dialogue.js';
import { createAudio } from './audio.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';

const WALK_SPEED = 280;
const MUTE_RECT = { x: VIEW_W - 116, y: 12, w: 100, h: 40 };

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const audio = createAudio();

/** A fresh night: stage 0, two objects in the bag, Zeph by the door. */
export function createState() {
  return {
    stage: 0,
    drawerOpen: false,
    coffeeReady: false,
    doorOpen: false,
    pendingWin: false,
    metMira: false,
    miraRemindedCoffee: false,
    inventory: startingInventory(),
    selectedIndex: -1,
    selectedItem: null,
    selectedItemName: '',
    zeph: { x: 300, targetX: 300, facing: 1, walking: false },
    dialogue: { lines: [], index: 0 },
    muted: false,
    mouseX: 0,
    mouseY: 0,
    hoverLabel: null,
    pendingAction: null,
  };
}

const state = createState();

/** Show lines in the dialogue box; the game waits while the player reads. */
function showLines(lines) {
  state.dialogue = { lines, index: 0 };
  announce(`${lines[0].speaker}: ${lines[0].text}`);
}

/** Advance one line; when the last line ends, a pending win completes. */
function advanceDialogue() {
  const d = state.dialogue;
  if (d.lines.length === 0) return;
  d.index += 1;
  if (d.index >= d.lines.length) {
    state.dialogue = { lines: [], index: 0 };
    if (state.pendingWin) completeWin();
  } else {
    announce(`${d.lines[d.index].speaker}: ${d.lines[d.index].text}`);
  }
}

function announce(message) {
  status.textContent = message;
}

/** Select inventory slot i (or deselect when it is already selected). */
function selectSlot(i) {
  if (i < 0 || i >= state.inventory.length) return;
  if (state.selectedIndex === i) {
    state.selectedIndex = -1;
    state.selectedItem = null;
    state.selectedItemName = '';
  } else {
    state.selectedIndex = i;
    state.selectedItem = state.inventory[i];
    state.selectedItemName = ITEMS[state.inventory[i]].name;
    audio.click();
  }
}

/** Walk Zeph to x, then run the queued action when he arrives. */
function walkTo(x, action) {
  state.zeph.targetX = Math.max(40, Math.min(VIEW_W - 40, x));
  state.pendingAction = action ?? null;
}

/** The story answers after Zeph arrives at the spot. */
function runAction(action) {
  if (!action) return;
  const target = action.target;
  const item = state.selectedItem;
  if (item) {
    const result = useLines(item, target, state);
    if (result && result.ok) {
      applyUseSuccess(item, target, result.lines);
    } else if (result) {
      showLines(result.lines);
      audio.denied();
    }
    state.selectedIndex = -1;
    state.selectedItem = null;
    state.selectedItemName = '';
    return;
  }
  if (target === 'mira') {
    if (!state.metMira) {
      state.metMira = true;
      if (state.stage === 0) state.stage = 1;
    }
    if (state.stage === 3 && !state.miraRemindedCoffee) state.miraRemindedCoffee = true;
    showLines(miraLines(state));
    audio.click();
    return;
  }
  showLines(inspectLines(target, state));
  audio.click();
}

/** What a successful use changes: the drawer opens, the coffee is brewed, the night ends. */
function applyUseSuccess(item, target, lines) {
  if (target === 'drawer' && item === 'key') {
    state.drawerOpen = true;
    state.stage = 2;
    addItem(state.inventory, 'note');
    audio.pickup();
  } else if (target === 'mira' && item === 'note' && state.stage === 2) {
    state.inventory = state.inventory.filter((id) => id !== 'note');
    state.coffeeReady = true;
    state.stage = 3;
    addItem(state.inventory, 'coffee');
    audio.pour();
  } else if (target === 'door' && item === 'coffee') {
    state.pendingWin = true;
    audio.pour();
  }
  showLines(lines);
}

/** The door opens and the overlay appears once the last line is read. */
function completeWin() {
  state.pendingWin = false;
  state.stage = 4;
  state.doorOpen = true;
  audio.win();
  announce('Kopi Malam selesai. Kios boleh tutup.');
}

/** Restart the night from the beginning. */
function restart() {
  const fresh = createState();
  Object.assign(state, fresh);
  state.zeph = fresh.zeph;
  state.dialogue = fresh.dialogue;
  state.inventory = fresh.inventory;
  showLines(OPENING);
}

/** Inventory strip geometry, shared by hit-testing and drawing. */
function inventorySlotAt(x, y) {
  if (y < STRIP_Y - 6 || y > STRIP_Y + 38) return -1;
  for (const slot of layoutInventory(ctx, state.inventory)) {
    if (x >= slot.x - 4 && x <= slot.x + slot.w) return slot.index;
  }
  return -1;
}

/** The letterbox transform: scene scale and offsets mapping client pixels to scene points. */
const view = { scale: 1, ox: 0, oy: 0 };

/** Convert a pointer event to scene coordinates (the canvas fills the window). */
function toScene(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - view.ox) / view.scale,
    y: (event.clientY - rect.top - view.oy) / view.scale,
  };
}

/** One click: dialogue first, then mute, inventory, hotspot, or plain floor to walk to. */
function onClick(event) {
  audio.unlock();
  const p = toScene(event);
  if (state.stage >= 4) { restart(); return; }
  if (state.dialogue.lines.length > 0) { advanceDialogue(); return; }
  if (p.x >= MUTE_RECT.x && p.x <= MUTE_RECT.x + MUTE_RECT.w && p.y >= MUTE_RECT.y && p.y <= MUTE_RECT.y + MUTE_RECT.h) {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    return;
  }
  const slot = inventorySlotAt(p.x, p.y);
  if (slot >= 0) { selectSlot(slot); return; }
  const spot = hotspotAt(p.x, p.y);
  if (spot) {
    walkTo(standPointFor(spot), { target: spot.id });
    return;
  }
  if (p.y > 540 && p.y < 632) walkTo(p.x, null);
}

/** Hover: the cursor says what answers back, and a label follows it. */
function onMove(event) {
  const p = toScene(event);
  state.mouseX = p.x;
  state.mouseY = p.y;
  const spot = hotspotAt(p.x, p.y);
  const slot = inventorySlotAt(p.x, p.y);
  if (spot) {
    state.hoverLabel = state.selectedItem ? `Pakai ${state.selectedItemName} di ${spot.label}` : spot.label;
    canvas.style.cursor = 'pointer';
  } else if (slot >= 0) {
    state.hoverLabel = ITEMS[state.inventory[slot]].name;
    canvas.style.cursor = 'pointer';
  } else if (p.x >= MUTE_RECT.x && p.x <= MUTE_RECT.x + MUTE_RECT.w && p.y >= MUTE_RECT.y && p.y <= MUTE_RECT.y + MUTE_RECT.h) {
    state.hoverLabel = 'Suara';
    canvas.style.cursor = 'pointer';
  } else {
    state.hoverLabel = null;
    canvas.style.cursor = 'default';
  }
}

/** Keyboard: walk with arrows, E uses the nearest spot, 1-4 pick an item, Space reads on. */
function onKey(event) {
  audio.unlock();
  if (state.stage >= 4) { if (event.key === ' ' || event.key === 'Enter') restart(); return; }
  if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    return;
  }
  if (state.dialogue.lines.length > 0) {
    if (event.key === ' ' || event.key === 'Enter' || event.key === 'Escape') { event.preventDefault(); advanceDialogue(); }
    return;
  }
  if (event.key >= '1' && event.key <= '4') { selectSlot(Number(event.key) - 1); return; }
  if (event.key === 'Escape') {
    state.selectedIndex = -1; state.selectedItem = null; state.selectedItemName = '';
    return;
  }
  const step = 60;
  if (event.key === 'ArrowLeft' || event.key === 'a') { event.preventDefault(); walkTo(state.zeph.x - step, null); }
  if (event.key === 'ArrowRight' || event.key === 'd') { event.preventDefault(); walkTo(state.zeph.x + step, null); }
  if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
    let best = null;
    let bestDist = Infinity;
    for (const spot of hotspotList()) {
      const d = Math.abs(spot.standX - state.zeph.x);
      if (d < bestDist) { bestDist = d; best = spot; }
    }
    if (best && bestDist < 320) walkTo(standPointFor(best), { target: best.id });
  }
}

/** Fit the 1280x720 scene into the window without stretching it: letterboxed, centred. */
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || VIEW_W;
  const cssH = canvas.clientHeight || VIEW_H;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  view.scale = Math.min(cssW / VIEW_W, cssH / VIEW_H);
  view.ox = (cssW - VIEW_W * view.scale) / 2;
  view.oy = (cssH - VIEW_H * view.scale) / 2;
  ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.ox, dpr * view.oy);
}

/** Paint the letterbox bars around the scene, then one frame of the game. */
function paintFrame(t) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
  drawFrame(ctx, state, t);
}

/** The frame loop: Zeph walks toward his target, then the queued action fires. */
function runGame() {
  resize();
  window.addEventListener('resize', resize);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) state.zeph.walking = false;
  });
  showLines(OPENING);
  announce('Kios Kopi Tengah Malam. Klik Mira untuk bicara.');
  let last = performance.now();
  let stepTimer = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;
    const z = state.zeph;
    const dx = z.targetX - z.x;
    if (Math.abs(dx) > 4) {
      z.walking = true;
      z.facing = dx > 0 ? 1 : -1;
      z.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
      stepTimer += dt;
      if (stepTimer > 0.32) { stepTimer = 0; audio.step(); }
    } else {
      z.walking = false;
      if (state.pendingAction) {
        const action = state.pendingAction;
        state.pendingAction = null;
        runAction(action);
      }
    }
    paintFrame(t);
  }
  requestAnimationFrame(frame);
}

/** Staged screenshots: paint the named scene twice, then signal readiness. */
function runShot(name) {
  resize();
  stageShot({ state, showLines, addItem, selectSlot, completeWin }, name);
  let painted = 0;
  function paint() {
    paintFrame(1.6);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// For playtests and screenshots: the live state, readable from the console.
window.__game = state;
/** Inventory slot boxes, for playtests that click an item by id. */
window.__inventorySlots = () => layoutInventory(ctx, state.inventory);

if (shot) runShot(shot);
else runGame();
