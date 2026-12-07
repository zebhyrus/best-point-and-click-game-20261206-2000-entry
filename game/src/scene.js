// The painted kiosk: every wall, plank and glow is drawn in code, watercolor style —
// translucent washes layered over each other, soft edges, a warm lamp as the focal point.
// Layout constants live here so hotspots, walking and rendering all agree on one scene.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 628;
export const COUNTER_TOP = 468;
export const COUNTER_LEFT = 620;
export const COUNTER_RIGHT = 1230;

/** Hotspot rectangles in scene coordinates. */
export const HOTSPOTS = {
  door: { x: 52, y: 236, w: 150, h: 330, label: 'Pintu', standX: 230 },
  drawer: { x: 700, y: 492, w: 150, h: 62, label: 'Laci', standX: 760 },
  cup: { x: 850, y: 408, w: 76, h: 60, label: 'Cangkir', standX: 880 },
};
/** Mira, the barista, stands behind the counter. */
export const MIRA = { x: 1000, y: 300, w: 150, h: 240, label: 'Mira', standX: 930 };

/** A deterministic wash: blobs of translucent colour, seeded so every run paints the same wall. */
function wash(ctx, seed, x, y, w, h, colors, blobs) {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < blobs; i += 1) {
    const bx = x + rnd() * w;
    const by = y + rnd() * h;
    const r = 24 + rnd() * 70;
    const c = colors[Math.floor(rnd() * colors.length)];
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
    g.addColorStop(0, c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint the whole room: night wall, window with moon and rain, lamp glow, door, counter, floor. */
export function drawBackground(ctx, t, state) {
  // Night wall wash.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#1b1740');
  wall.addColorStop(0.6, '#241d4e');
  wall.addColorStop(1, '#2e2456');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 560);
  wash(ctx, 11, 0, 0, VIEW_W, 560, ['rgba(84,66,150,0.20)', 'rgba(46,32,96,0.25)', 'rgba(120,90,190,0.10)'], 46);

  drawWindow(ctx, t);
  drawDoor(ctx, state);
  drawShelves(ctx);
  drawLamp(ctx, t);
  drawCounter(ctx, state, t);
  drawFloor(ctx, t);
}

/** Window on the back wall: moon, stars, rain streaks sliding down. */
function drawWindow(ctx, t) {
  ctx.save();
  ctx.fillStyle = '#0e0b26';
  ctx.fillRect(420, 90, 260, 220);
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 10;
  ctx.strokeRect(420, 90, 260, 220);
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(550, 90); ctx.lineTo(550, 310); ctx.moveTo(420, 200); ctx.lineTo(680, 200); ctx.stroke();
  // Moon and stars.
  ctx.fillStyle = '#f5e9c8';
  ctx.beginPath(); ctx.arc(625, 135, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9c48f';
  ctx.beginPath(); ctx.arc(616, 128, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5e9c8';
  for (const [sx, sy, r] of [[450, 120, 2], [480, 260, 2], [520, 110, 1.5], [660, 250, 2], [650, 105, 1.5], [445, 180, 1.5]]) {
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  // Rain streaks, drifting down the glass.
  ctx.strokeStyle = 'rgba(180,200,255,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const rx = 430 + ((i * 37) % 240);
    const ry = 95 + (((t * 90 + i * 53) % 210));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke();
  }
  ctx.restore();
}

/** The wooden door on the left, with a small sign and a warm crack of light when it opens. */
function drawDoor(ctx, state) {
  const d = HOTSPOTS.door;
  ctx.save();
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(d.x - 8, d.y - 10, d.w + 16, d.h + 10);
  ctx.fillStyle = state.doorOpen ? '#f7c873' : '#6b4423';
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.strokeStyle = 'rgba(30,16,8,0.6)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(d.x, d.y + i * 82); ctx.lineTo(d.x + d.w, d.y + i * 82); ctx.stroke();
  }
  if (state.doorOpen) {
    ctx.fillStyle = 'rgba(255,214,140,0.85)';
    ctx.beginPath();
    ctx.moveTo(d.x + 18, d.y + 30); ctx.lineTo(d.x + 132, d.y + 30);
    ctx.lineTo(d.x + 150, d.y + d.h - 20); ctx.lineTo(d.x, d.y + d.h - 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c1a0e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAGI', d.x + d.w / 2, d.y + 150);
  } else {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(d.x + 38, d.y + 120, 74, 52);
    ctx.fillStyle = '#3a2412';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUKA', d.x + d.w / 2, d.y + 143);
    ctx.fillText('24 JAM', d.x + d.w / 2, d.y + 164);
    ctx.fillStyle = '#d8b25e';
    ctx.beginPath(); ctx.arc(d.x + d.w - 22, d.y + 190, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Shelves with jars and a hanging sign, above the counter. */
function drawShelves(ctx) {
  ctx.save();
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(700, 150, 480, 12);
  ctx.fillRect(700, 250, 480, 12);
  const jars = [
    [720, 118, '#a85f3c'], [780, 112, '#7a5a2e'], [845, 120, '#5e7a4a'],
    [910, 110, '#8a4a5e'], [975, 118, '#a85f3c'], [1040, 112, '#4a6a7a'], [1105, 118, '#7a5a2e'],
  ];
  for (const [jx, jy, col] of jars) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(jx, jy + 18, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(jx - 14, jy + 2, 6, 26);
  }
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(730, 272, 190, 44);
  ctx.fillStyle = '#3a2412';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOPI MALAM', 825, 300);
  ctx.restore();
}

/** The hanging lamp: the scene's warm focal point, swaying almost still. */
function drawLamp(ctx, t) {
  const lx = 930;
  const ly = 120 + Math.sin(t * 0.6) * 2;
  ctx.save();
  const glow = ctx.createRadialGradient(lx, ly + 40, 10, lx, ly + 40, 260);
  glow.addColorStop(0, 'rgba(255,196,110,0.55)');
  glow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 260, ly - 220, 520, 520);
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 14); ctx.stroke();
  ctx.fillStyle = '#3a5a3a';
  ctx.beginPath(); ctx.moveTo(lx - 42, ly + 6); ctx.lineTo(lx + 42, ly + 6); ctx.lineTo(lx + 26, ly - 26); ctx.lineTo(lx - 26, ly - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(lx, ly + 12, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** The long wooden counter, its drawer (slides out when opened) and the cup on top. */
function drawCounter(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(COUNTER_LEFT, COUNTER_TOP, COUNTER_RIGHT - COUNTER_LEFT, 180);
  ctx.fillStyle = '#7a4e28';
  ctx.fillRect(COUNTER_LEFT, COUNTER_TOP, COUNTER_RIGHT - COUNTER_LEFT, 16);
  ctx.strokeStyle = 'rgba(30,16,8,0.55)';
  ctx.lineWidth = 2;
  for (let x = COUNTER_LEFT + 60; x < COUNTER_RIGHT; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, COUNTER_TOP + 18); ctx.lineTo(x, COUNTER_TOP + 180); ctx.stroke();
  }
  // Drawer front: slides down-and-out when the key opens it.
  const dr = HOTSPOTS.drawer;
  const slide = state.drawerOpen ? 14 : 0;
  ctx.fillStyle = state.drawerOpen ? '#8a5a30' : '#6b4423';
  ctx.fillRect(dr.x, dr.y + slide, dr.w, dr.h);
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(dr.x, dr.y + slide, dr.w, dr.h);
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + slide + dr.h / 2, 7, 0, Math.PI * 2); ctx.fill();
  if (state.drawerOpen) {
    ctx.fillStyle = '#2a1608';
    ctx.fillRect(dr.x + 8, dr.y + slide + dr.h - 4, dr.w - 16, 10);
  }
  // The cup on the counter, steaming once coffee is brewed, on a small saucer.
  const cup = HOTSPOTS.cup;
  ctx.fillStyle = '#8a7a5a';
  ctx.beginPath(); ctx.ellipse(cup.x + cup.w / 2, cup.y + cup.h + 2, cup.w / 2 + 8, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.coffeeReady ? '#f3ead2' : '#cfc4a8';
  ctx.beginPath();
  ctx.moveTo(cup.x + 10, cup.y + 8); ctx.lineTo(cup.x + cup.w - 10, cup.y + 8);
  ctx.lineTo(cup.x + cup.w - 16, cup.y + cup.h); ctx.lineTo(cup.x + 16, cup.y + cup.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cup.x + cup.w - 8, cup.y + 34, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  if (state.coffeeReady) {
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath(); ctx.ellipse(cup.x + cup.w / 2, cup.y + 12, 24, 4, 0, 0, Math.PI * 2); ctx.fill();
    drawSteam(ctx, cup.x + cup.w / 2, cup.y - 6, t);
  }
  ctx.restore();
}

/** Three curling steam wisps above the cup. */
export function drawSteam(ctx, x, y, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(240,235,220,0.7)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const off = (i - 1) * 12;
    const sway = Math.sin(t * 2 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x + off, y);
    ctx.quadraticCurveTo(x + off + sway, y - 16, x + off - sway * 0.5, y - 32);
    ctx.stroke();
  }
  ctx.restore();
}

/** Wooden plank floor with a soft rug under the counter. */
function drawFloor(ctx, t) {
  ctx.save();
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#3d2716');
  floor.addColorStop(1, '#2a1a0e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, VIEW_W, 160);
  wash(ctx, 29, 0, 560, VIEW_W, 160, ['rgba(122,78,40,0.25)', 'rgba(60,38,20,0.3)'], 30);
  ctx.strokeStyle = 'rgba(20,10,4,0.5)';
  ctx.lineWidth = 2;
  for (let y = 580; y < 720; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  ctx.fillStyle = '#6e2f35';
  ctx.beginPath(); ctx.ellipse(880, 604, 260, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7e3a40';
  ctx.beginPath(); ctx.ellipse(880, 604, 220, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
