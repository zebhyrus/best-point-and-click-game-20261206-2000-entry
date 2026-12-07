// Rendering: Zeph the walking detective, Mira the barista, the dialogue box,
// the inventory strip and the end-of-night overlay — all drawn from the same state.
import { VIEW_W, VIEW_H, FLOOR_Y, drawBackground, drawSteam } from './scene.js';
import { drawHotspots } from './hotspots.js';
import { ITEMS, drawItemIcon, layoutInventory, STRIP_Y, STRIP_RIGHT } from './inventory.js';
import { objectiveFor } from './dialogue.js';

/** Draw Zeph: coat, hat and scarf, feet planted on the floor, legs stepping while he walks. */
export function drawZeph(ctx, zeph, t) {
  const x = zeph.x;
  const y = FLOOR_Y;
  const walking = zeph.walking;
  const bob = walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 1.8) * 1.5;
  const dir = zeph.facing;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // Soft shadow on the floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, bob, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs: two steps alternating while walking, together while standing.
  const step = walking ? Math.sin(t * 10) * 10 : 0;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6 - step, 0); ctx.stroke();
  // Coat: warm rust, so Zeph reads against the blue night wall.
  ctx.fillStyle = '#a86a35';
  ctx.beginPath();
  ctx.moveTo(-16, -96); ctx.lineTo(16, -96); ctx.lineTo(20, -50); ctx.lineTo(-20, -50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c08a4a';
  ctx.fillRect(-16, -96, 32, 10);
  // Scarf, fluttering a little.
  ctx.fillStyle = '#a83c3c';
  ctx.fillRect(-12, -98, 24, 8);
  ctx.beginPath(); ctx.moveTo(8, -92); ctx.quadraticCurveTo(18 + Math.sin(t * 3) * 3, -84, 14, -74); ctx.lineTo(6, -76); ctx.closePath(); ctx.fill();
  // Head and hat.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -112, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(-16, -128, 32, 8);
  ctx.fillRect(-9, -142, 18, 16);
  // Nose and eye, so the face reads from the side.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.moveTo(12, -114); ctx.lineTo(19, -110); ctx.lineTo(12, -108); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a1210';
  ctx.beginPath(); ctx.arc(7, -114, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Draw Mira behind the counter: bun, apron, arms resting, gentle idle sway. */
export function drawMira(ctx, t) {
  const x = 1075;
  const top = 300;
  const sway = Math.sin(t * 1.2) * 2;
  ctx.save();
  ctx.translate(x + sway, top);
  // Shadow on the counter back.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 168, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Dress and apron.
  ctx.fillStyle = '#7a4a5e';
  ctx.beginPath();
  ctx.moveTo(-34, 40); ctx.lineTo(34, 40); ctx.lineTo(40, 170); ctx.lineTo(-40, 170);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.moveTo(-24, 52); ctx.lineTo(24, 52); ctx.lineTo(30, 170); ctx.lineTo(-30, 170);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4a5e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-24, 52); ctx.lineTo(24, 52); ctx.stroke();
  // Arms on the counter.
  ctx.strokeStyle = '#e8c39a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, 60); ctx.quadraticCurveTo(-44, 110, -30, 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, 60); ctx.quadraticCurveTo(44, 110, 30, 150); ctx.stroke();
  // Head, hair and bun.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, 8, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath(); ctx.arc(0, 2, 21, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -22, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1210';
  ctx.beginPath(); ctx.arc(-7, 8, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, 8, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 14, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

/** The dialogue bar sits at the very bottom, under Zeph's feet, so the character stays visible. */
export function drawDialogue(ctx, dialogue) {
  ctx.save();
  const bx = 24, by = 632, bw = 1232, bh = 84;
  if (!dialogue || dialogue.lines.length === 0) {
    // No one is talking: a quiet hint bar in the same place.
    ctx.fillStyle = 'rgba(16,10,28,0.6)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill();
    ctx.fillStyle = '#a89878';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Klik lantai untuk berjalan · klik hotspot untuk memakai · klik benda di tas untuk memilih · 1-4 pilih benda · M suara', bx + bw / 2, by + bh / 2);
    ctx.restore();
    return;
  }
  const current = dialogue.lines[dialogue.index];
  ctx.fillStyle = 'rgba(16,10,28,0.92)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(current.speaker, bx + 20, by + 26);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, current.text, bx + 20, by + 52, bw - 40, 21);
  ctx.fillStyle = '#a89878';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('klik untuk lanjut ▸', bx + bw - 16, by + 24);
  ctx.restore();
}

/** Word-wrap one paragraph into the dialogue box. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

/** The inventory strip along the top-right, under the mute button, with item names. */
export function drawInventory(ctx, state) {
  ctx.save();
  const slots = layoutInventory(ctx, state.inventory);
  ctx.fillStyle = 'rgba(16,10,28,0.75)';
  const stripX = slots.length ? slots[0].x - 76 : STRIP_RIGHT - 76;
  ctx.beginPath(); ctx.roundRect(stripX, STRIP_Y - 6, STRIP_RIGHT - stripX + 8, 44, 10); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tas:', stripX + 10, STRIP_Y + 12);
  for (const slot of slots) {
    const selected = state.selectedIndex === slot.index;
    drawItemIcon(ctx, slot.itemId, slot.x, slot.y, selected, 32);
    ctx.fillStyle = selected ? '#ffd98a' : '#d8cbb2';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(ITEMS[slot.itemId].name, slot.x + 38, slot.y + 16);
  }
  ctx.restore();
}

/** Title and objective across the top, readable even on the small contact sheet. */
export function drawHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,28,0.75)';
  ctx.beginPath(); ctx.roundRect(16, 12, 560, 62, 10); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Kios Kopi Tengah Malam', 30, 40);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(objectiveFor(state), 30, 62);
  // Mute button, top right.
  ctx.fillStyle = 'rgba(16,10,28,0.75)';
  ctx.beginPath(); ctx.roundRect(VIEW_W - 116, 12, 100, 40, 10); ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'Suara: Mati' : 'Suara: Hidup', VIEW_W - 66, 38);
  ctx.restore();
}

/** The end-of-night overlay: warm light, the finished cup, and the restart hint. */
export function drawWinOverlay(ctx, state, t) {
  if (state.stage < 4) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(16,10,28,0.95)';
  ctx.beginPath(); ctx.roundRect(340, 190, 600, 300, 16); ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kopi Malam Selesai', 640, 260);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Zeph menemukan resepnya, Mira menyeduh kopinya,', 640, 310);
  ctx.fillText('dan malam yang hujan berakhir dengan hangat.', 640, 340);
  drawSteam(ctx, 640, 402, t);
  ctx.fillStyle = '#a89878';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Klik di mana saja untuk bermain lagi', 640, 450);
  ctx.restore();
}

/** One full frame: background, characters, hotspots, dialogue, strip, overlay. */
export function drawFrame(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawBackground(ctx, t, state);
  drawMira(ctx, t);
  drawZeph(ctx, state.zeph, t);
  drawHotspots(ctx, t, state);
  drawHud(ctx, state);
  drawDialogue(ctx, state.dialogue);
  drawInventory(ctx, state);
  drawWinOverlay(ctx, state, t);
  // Hover label near the cursor: what this spot answers to.
  if (state.hoverLabel && !state.dialogue.lines.length) {
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(state.hoverLabel).width;
    ctx.fillStyle = 'rgba(20,12,30,0.9)';
    ctx.beginPath();
    ctx.roundRect(state.mouseX + 14, state.mouseY - 12, tw + 16, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.hoverLabel, state.mouseX + 22, state.mouseY + 1);
    ctx.restore();
  }
}
