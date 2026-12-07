// Hotspots: what the mouse is over, what a click means, and the pulsing gold rings
// that make each usable spot readable at a glance, even shrunk to a contact sheet.
import { HOTSPOTS, MIRA } from './scene.js';

/** The interactive spots in draw order: door, drawer, cup, then Mira herself. */
export function hotspotList() {
  return [
    { id: 'door', ...HOTSPOTS.door },
    { id: 'drawer', ...HOTSPOTS.drawer },
    { id: 'cup', ...HOTSPOTS.cup },
    { id: 'mira', ...MIRA },
  ];
}

/** Which hotspot (if any) contains scene point (x, y). Mira is checked last so the cup wins. */
export function hotspotAt(x, y) {
  const spots = hotspotList();
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

/** Where Zeph stands to use a hotspot (the floor point nearest to it). */
export function standPointFor(spot) {
  return spot.standX;
}

/** Draw the pulsing outline and name tag over every hotspot. */
export function drawHotspots(ctx, t, state) {
  for (const spot of hotspotList()) {
    const pulse = 0.45 + 0.25 * Math.sin(t * 2.4);
    ctx.save();
    ctx.strokeStyle = `rgba(255,217,138,${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 12;
    ctx.beginPath();
    ctx.roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    // Name tag above the spot.
    const label = spot.label;
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const lx = spot.x + spot.w / 2 - tw / 2 - 8;
    const ly = spot.y - 30;
    ctx.fillStyle = 'rgba(20,12,30,0.85)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, tw + 16, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 8, ly + 12);
    ctx.restore();
  }
  // A small "use" hint when an item is selected: the cursor's job, in words.
  if (state.selectedItem) {
    ctx.save();
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(`Memakai: ${state.selectedItemName} — klik hotspot untuk menggunakannya`, 640, 34);
    ctx.restore();
  }
}
