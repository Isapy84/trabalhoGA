/**
 * Matrizes Pixel Art para os sprites do Arcade Galaga
 * Cada caractere representa uma cor na paleta do sprite.
 */

export type PixelMatrix = string[];

export const PLAYER_SHIP_SPRITE: PixelMatrix = [
  '.......WW.......',
  '.......WW.......',
  '......WCCW......',
  '......WCCW......',
  '.....WWCCWW.....',
  '..O..WWCCWW..O..',
  '..O..WCCCCW..O..',
  '.BWB.WCCCCW.BWB.',
  '.BWBWWCCCCWWBWB.',
  'BWWBWWCCCCWWBWWB',
  'BWWWWWCCCCWWWWWB',
  'BWWWW.WCCW.WWWWB',
  'BWW...WCCW...WWB',
  'BOO...W..W...OOB',
  '.O............O.',
];

export const ALIEN_RED_SPRITE: PixelMatrix = [
  '...B........B...',
  '..BBB......BBB..',
  '..BB.RRRRRR.BB..',
  '...RRRRRRRRRR...',
  '..RRRRRRRRRRRR..',
  '..RRYRRRRRRYRR..',
  '..RRRRRRRRRRRR..',
  '...RRRRRRRRRR...',
  '....RR.RR.RR....',
  '...RR..RR..RR...',
  '..BB........BB..',
];

export const ALIEN_PINK_SPRITE: PixelMatrix = [
  '....P......P....',
  '...PP......PP...',
  '..BPPPPPPPPPPB..',
  '.BBPPPPPPPPPPBB.',
  '.B.PPPPPPPPPP.B.',
  '...PPYPPPPYPP...',
  '...PPPPPPPPPP...',
  '....PPPPPPPP....',
  '...PP..PP..PP...',
  '..BB........BB..',
];

export const ALIEN_GREEN_SPRITE: PixelMatrix = [
  '...G........G...',
  '....G......G....',
  '..BGGGGGGGGGGB..',
  '.BBGGGGGGGGGGGB.',
  '.B.GGGGGGGGGG.B.',
  '...GGYGGGGYGG...',
  '...GGGGGGGGGG...',
  '....GGGGGGGG....',
  '...GG..GG..GG...',
  '..BB........BB..',
];

export const DECOR_SHIP_SPRITE: PixelMatrix = [
  '..BB........',
  '..BWW.......',
  '.OBCCWWW....',
  'OOBCCCCWWWW.',
  '.OBCCWWW....',
  '..BWW.......',
  '..BB........',
];

export const DECOR_UFO_SPRITE: PixelMatrix = [
  '....CCCC....',
  '...CCCCCC...',
  '..CCYCCYCC..',
  '.BBBBBBBBBB.',
  'PPPPPPPPPPPP',
  '..OO....OO..',
];

export const DECOR_METEOR_SPRITE: PixelMatrix = [
  '...OO...',
  '..ORRO..',
  '.ORRYRO.',
  'ORRRRRRO',
  'ORRYRRRO',
  '.ORRRRO.',
  '..OOOO..',
];

export const PALETTE: Record<string, string> = {
  W: '#f8fafc', // Branco nave
  C: '#22d3ee', // Ciano neon
  B: '#38bdf8', // Azul asas
  O: '#fb923c', // Laranja propulsor
  R: '#ef4444', // Vermelho alien topo
  P: '#ff1493', // Rosa choque alien
  G: '#a3e635', // Verde-limão alien
  Y: '#facc15', // Amarelo olhos/laser
};

/** Desenha uma matriz pixel art centralizada em (cx, cy). */
export function drawPixelSprite(
  ctx: CanvasRenderingContext2D,
  matrix: PixelMatrix,
  cx: number,
  cy: number,
  pixelSize = 2.5
) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const startX = cx - (cols * pixelSize) / 2;
  const startY = cy - (rows * pixelSize) / 2;

  for (let r = 0; r < rows; r++) {
    const row = matrix[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      const color = PALETTE[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(startX + c * pixelSize),
        Math.round(startY + r * pixelSize),
        Math.ceil(pixelSize),
        Math.ceil(pixelSize)
      );
    }
  }
}

