// Dialogue and Mira's memory: what she says depends on what the player has already
// done, so she remembers the note, the key and the coffee instead of repeating herself.

/** One spoken line: who says it and the words the dialogue box shows. */
export function line(speaker, text) {
  return { speaker, text };
}

/** Mira's opening line, shown when the game starts. */
export const OPENING = [
  line('Mira', 'Selamat datang di Kios Kopi Tengah Malam. Hujan di luar, kopi di dalam — tapi Resep Kopi Malamku hilang.'),
  line('Mira', 'Terakhir kulihat di laci bawah meja. Lacinya terkunci... kunci kios di sakumu pasti bisa membukanya.'),
];

/** What Mira says when clicked, chosen by how far the story has gone. */
export function miraLines(state) {
  if (state.stage >= 4) {
    return [line('Mira', 'Kopi malam selesai, kios boleh tutup. Terima kasih sudah menemani, Zeph.')];
  }
  if (state.stage === 3) {
    if (state.miraRemindedCoffee) {
      return [line('Mira', 'Kopimu sudah jadi, hangat di cangkir. Bawa lewat pintu, biar malam ini ada yang menemanimu pulang.')];
    }
    return [line('Mira', 'Kopi Malam sudah diseduh! Ambil cangkirnya... eh, kopinya sudah di sakumu. Lewat pintu, hati-hati di jalan.')];
  }
  if (state.stage === 2) {
    return [line('Mira', 'Itu dia catatanku! Berikan padaku, biar kuseduh Kopi Malamnya sekarang juga.')];
  }
  if (state.metMira) {
    return [line('Mira', 'Laci bawah meja, kunci kios di sakumu. Resepnya ada di dalam, aku yakin.')];
  }
  return OPENING;
}

/** Lines for using an inventory item on a hotspot or on Mira. Returns null when nothing fits. */
export function useLines(itemId, target, state) {
  if (target === 'drawer') {
    if (itemId === 'key') return { ok: true, lines: [line('Zeph', 'Klik. Laci terbuka... ini dia, Catatan Resep Kopi Malam!')] };
    if (itemId === 'coin') return { ok: false, lines: [line('Zeph', 'Koin tidak muat di lubang kunci. Bukan ini kuncinya.')] };
    return { ok: false, lines: [line('Zeph', 'Benda ini tidak membuka laci.')] };
  }
  if (target === 'mira') {
    if (itemId === 'note') return { ok: true, lines: [line('Mira', 'Resepku! Kau menemukannya! Tunggu sebentar — air panas, biji malam, sedikit gula...'), line('Mira', 'Selesai. Kopi Malam untukmu, Zeph. Kau selalu ingat jalan pulang ke kios ini.')] };
    if (itemId === 'coin') return { ok: false, lines: [line('Mira', 'Simpan koinmu. Kopi malam ini gratis untuk yang mau membantu.')] };
    if (itemId === 'coffee') return { ok: false, lines: [line('Mira', 'Itu kopimu, bukan untukku. Minum selagi hangat, di luar sana dingin.')] };
    return { ok: false, lines: [line('Mira', 'Hmm? Coba tunjukkan padaku nanti, ya.')] };
  }
  if (target === 'door') {
    if (itemId === 'coffee') return { ok: true, lines: [line('Zeph', 'Kopi hangat di tangan, hujan di luar... malam ini selesai dengan baik.')] };
    return { ok: false, lines: [line('Zeph', 'Pintu itu... nanti dulu. Kopi belum selesai.')] };
  }
  if (target === 'cup') {
    if (itemId === 'coffee') return { ok: false, lines: [line('Zeph', 'Kopinya sudah di tanganku. Cangkir ini tinggal kenangan.')] };
    return { ok: false, lines: [line('Zeph', 'Cangkir kosong menunggu diseduh.')] };
  }
  return null;
}

/** Lines for clicking a hotspot with empty hands. */
export function inspectLines(target, state) {
  if (target === 'door') {
    if (state.stage >= 4) return [line('Zeph', 'Pintu terbuka ke pagi. Kios tutup, cerita selesai.')];
    if (state.stage === 3) return [line('Zeph', 'Di luar dingin dan hujan. Bawa kopinya, lalu pulang.'), line('Zeph', '(Pilih Kopi Malam di inventory, lalu klik pintu.)')];
    return [line('Zeph', 'Pintu ke jalan yang hujan. Belum saatnya pulang — kopi belum selesai.')];
  }
  if (target === 'drawer') {
    if (state.drawerOpen) return [line('Zeph', 'Laci sudah terbuka. Resepnya sudah di tangan.')] ;
    return [line('Zeph', 'Laci terkunci rapat. Lubang kuncinya kecil... kunci kios mungkin cocok.'), line('Zeph', '(Pilih Kunci Kios di inventory, lalu klik laci.)')];
  }
  if (target === 'cup') {
    if (state.coffeeReady) return [line('Zeph', 'Cangkir mengepul hangat. Aroma Kopi Malam memenuhi kios.')];
    return [line('Zeph', 'Cangkir kosong di atas meja. Kopi Malam belum diseduh.')];
  }
  if (target === 'mira') return miraLines(state);
  return [line('Zeph', '...')];
}

/** The objective line shown at the top of the screen, per stage. */
export function objectiveFor(state) {
  if (state.stage >= 4) return 'Selesai! Kopi Malam sudah diseduh — kios boleh tutup.';
  if (state.stage === 3) return 'Tujuan: bawa Kopi Malam melewati pintu.';
  if (state.stage === 2) return 'Tujuan: berikan Catatan Resep kepada Mira.';
  if (state.stage === 1) return 'Tujuan: buka laci dengan Kunci Kios.';
  return 'Tujuan: bicara dengan Mira, si pemilik kios.';
}
