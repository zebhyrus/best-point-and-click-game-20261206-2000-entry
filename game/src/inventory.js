// The inventory strip: the two objects Zeph starts with, plus whatever the story adds.
// Clicking an item selects it (gold outline); clicking a selected item again puts it away.

/** The catalogue: id, display name, short description, and how to draw the icon. */
export const ITEMS = {
  key: { id: 'key', name: 'Kunci Kios', desc: 'Kunci kuningan kios. Mungkin membuka laci.' },
  coin: { id: 'coin', name: 'Koin Tembaga', desc: 'Satu koin tembaga. Untuk hari hujan.' },
  note: { id: 'note', name: 'Catatan Resep', desc: 'Resep Kopi Malam, tulisan tangan Mira.' },
  coffee: { id: 'coffee', name: 'Kopi Malam', desc: 'Secangkir kopi hangat. Tujuan malam ini.' },
};

/** Zeph starts the night with two objects, as the bounty asks. */
export function startingInventory() {
  return ['key', 'coin'];
}

/** Add an item once; returns true when it was new. */
export function addItem(inventory, itemId) {
  if (inventory.includes(itemId)) return false;
  inventory.push(itemId);
  return true;
}

/** The inventory strip sits top-right, under the mute button: one row, right-aligned. */
export const STRIP_Y = 60;
export const STRIP_RIGHT = 1252;

/**
 * Lay out the inventory row: each slot's icon box and name, right-aligned so the row
 * grows left as the story adds items. Returns slots in inventory order.
 */
export function layoutInventory(ctx, inventory) {
  ctx.font = '13px Georgia, serif';
  const widths = inventory.map((itemId) => {
    const nameW = ctx.measureText(ITEMS[itemId].name).width;
    return 32 + 6 + nameW + 22;
  });
  const total = widths.reduce((a, b) => a + b, 0);
  const slots = [];
  let x = STRIP_RIGHT - total;
  inventory.forEach((itemId, i) => {
    slots.push({ itemId, index: i, x, y: STRIP_Y, w: widths[i], nameW: ctx.measureText(ITEMS[itemId].name).width });
    x += widths[i];
  });
  return slots;
}

/** Draw one inventory icon (size x size box) at (x, y); selected items get a gold ring. */
export function drawItemIcon(ctx, itemId, x, y, selected, size = 48) {
  ctx.save();
  ctx.fillStyle = selected ? '#3a2c10' : '#241a2e';
  ctx.strokeStyle = selected ? '#ffd98a' : '#6a5a7a';
  ctx.lineWidth = selected ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 8);
  ctx.fill();
  ctx.stroke();
  ctx.translate(x + size / 2, y + size / 2);
  const k = size / 48;
  ctx.scale(k, k);
  if (itemId === 'key') {
    ctx.strokeStyle = '#e8c25e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-6, -4, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(14, 8); ctx.moveTo(9, 4); ctx.lineTo(12, 10); ctx.moveTo(13, 1); ctx.lineTo(16, 7); ctx.stroke();
  } else if (itemId === 'coin') {
    ctx.fillStyle = '#c98a4a';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a5a2a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1', 0, 1);
  } else if (itemId === 'note') {
    ctx.fillStyle = '#f3ead2';
    ctx.fillRect(-11, -14, 22, 28);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-11, -14, 22, 28);
    ctx.strokeStyle = '#5a4a6a';
    ctx.beginPath();
    ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.moveTo(-7, 6); ctx.lineTo(3, 6);
    ctx.stroke();
  } else if (itemId === 'coffee') {
    ctx.fillStyle = '#f3ead2';
    ctx.fillRect(-13, -8, 26, 20);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -8, 26, 20);
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(-10, -5, 20, 6);
    ctx.strokeStyle = 'rgba(240,235,220,0.8)';
    ctx.beginPath(); ctx.moveTo(-5, -10); ctx.quadraticCurveTo(-2, -16, -5, -20); ctx.stroke();
  }
  ctx.restore();
}
