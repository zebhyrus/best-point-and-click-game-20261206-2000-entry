// The screenshot scenes behind ?shot=start|play|end: each one sets the real game state
// to a moment a player can actually reach, so the frame is what the game really looks
// like — never a mock-up. The cover shows the opening dialogue, the mid shot the found
// note, the end shot the finished night.
import { OPENING, line } from './dialogue.js';

/**
 * Stage `name` on the live game object ({ state, showLines, addItem, selectSlot }):
 * start = the opening (dialogue open, two items in the bag);
 * play = mid-puzzle (drawer open, note found, Mira remembers);
 * end = the finished night (door open, win overlay up).
 */
export function stageShot(game, name) {
  const { state, showLines } = game;
  if (name === 'play') {
    state.metMira = true;
    state.stage = 2;
    state.drawerOpen = true;
    state.zeph.x = 760;
    state.zeph.targetX = 760;
    state.zeph.facing = 1;
    game.addItem(state.inventory, 'note');
    showLines([
      line('Mira', 'Itu dia catatanku! Berikan padaku, biar kuseduh Kopi Malamnya sekarang juga.'),
    ]);
    return;
  }
  if (name === 'end') {
    state.metMira = true;
    state.stage = 4;
    state.drawerOpen = true;
    state.coffeeReady = true;
    state.doorOpen = true;
    state.zeph.x = 300;
    state.zeph.targetX = 300;
    state.zeph.facing = 1;
    game.addItem(state.inventory, 'coffee');
    state.dialogue = { lines: [], index: 0 };
    return;
  }
  // start (and any other name): the opening, dialogue already open.
  state.zeph.x = 300;
  state.zeph.targetX = 300;
  state.zeph.facing = 1;
  showLines(OPENING);
}
