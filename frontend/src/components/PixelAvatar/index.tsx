import { AvatarConfig } from '../../types';

interface PixelAvatarProps {
  config: AvatarConfig;
  imageSrc?: string;
  size?: number;
  isActive?: boolean;
  isSpeaking?: boolean;
}

const SCALE = 4;
const W = 16;
const H = 20;

type PixelGrid = (string | null)[][];

function buildAvatar(cfg: AvatarConfig): PixelGrid {
  const T = null; // transparent
  const S = cfg.skinTone;
  const H1 = cfg.hairColor;
  const E = cfg.eyeColor;
  const O = cfg.outfitColor;
  const B = cfg.blushColor ?? null;
  const A = cfg.accessoryColor ?? '#555555';

  // base grid 20 rows × 16 cols (index [row][col])
  const grid: PixelGrid = Array.from({ length: H }, () => Array(W).fill(T));

  // ── Hair top ──────────────────────────────────────────────
  const hairRows: Record<AvatarConfig['hairStyle'], number[][]> = {
    short:  [[4,5,6,7,8,9,10,11],[3,4,5,6,7,8,9,10,11,12]],
    long:   [[4,5,6,7,8,9,10,11],[3,4,5,6,7,8,9,10,11,12]],
    spiky:  [[5,7,9,11],[4,5,6,7,8,9,10,11,12]],
    bun:    [[6,7,8,9],[4,5,6,7,8,9,10,11]],
    bald:   [],
    curly:  [[4,5,6,7,8,9,10,11],[3,4,5,6,7,8,9,10,11,12],[3,12]],
  };
  hairRows[cfg.hairStyle].forEach((cols, r) => cols.forEach(c => { grid[r][c] = H1; }));

  // ── Face / Head ───────────────────────────────────────────
  for (let r = 2; r <= 7; r++) {
    for (let c = 4; c <= 11; c++) grid[r][c] = S;
  }
  // Ears
  grid[4][3] = S; grid[5][3] = S;
  grid[4][12] = S; grid[5][12] = S;

  // Hair sides
  if (cfg.hairStyle !== 'bald') {
    for (let r = 2; r <= 5; r++) {
      grid[r][3] = H1; grid[r][12] = H1;
    }
    if (cfg.hairStyle === 'long' || cfg.hairStyle === 'curly') {
      for (let r = 6; r <= 11; r++) {
        grid[r][3] = H1; grid[r][12] = H1;
      }
    }
  }

  // ── Eyes ──────────────────────────────────────────────────
  grid[4][5] = E; grid[4][6] = E;
  grid[4][9] = E; grid[4][10] = E;

  // Glasses overlay
  if (cfg.accessory === 'glasses') {
    grid[4][4] = A; grid[4][7] = A; grid[4][8] = A; grid[4][11] = A;
    grid[3][5] = A; grid[3][6] = A; grid[3][9] = A; grid[3][10] = A;
    grid[5][5] = A; grid[5][6] = A; grid[5][9] = A; grid[5][10] = A;
  }

  // Blush
  if (B) { grid[5][4] = B; grid[5][11] = B; }

  // ── Mouth ─────────────────────────────────────────────────
  grid[6][6] = '#CC6666'; grid[6][7] = '#CC3333'; grid[6][8] = '#CC3333'; grid[6][9] = '#CC6666';

  // ── Neck ──────────────────────────────────────────────────
  grid[8][7] = S; grid[8][8] = S;

  // ── Body / Outfit ─────────────────────────────────────────
  for (let r = 9; r <= 19; r++) {
    for (let c = 3; c <= 12; c++) grid[r][c] = O;
  }
  // Shoulders wider
  for (let c = 2; c <= 13; c++) { grid[9][c] = O; grid[10][c] = O; }

  // Outfit details
  if (cfg.outfitType === 'formal') {
    // White shirt front
    for (let r = 11; r <= 17; r++) { grid[r][7] = '#FDFEFE'; grid[r][8] = '#FDFEFE'; }
    // Tie
    grid[11][7] = '#922B21'; grid[12][7] = '#922B21'; grid[13][7] = '#C0392B'; grid[13][8] = '#922B21';
  }
  if (cfg.outfitType === 'hoodie') {
    // Hood/pocket detail
    grid[11][6] = '#2C3E50'; grid[11][9] = '#2C3E50';
    for (let c = 6; c <= 9; c++) grid[15][c] = '#2C3E50';
  }
  if (cfg.outfitType === 'robe') {
    // Stars/mystical detail
    grid[11][5] = '#F1C40F'; grid[13][10] = '#F1C40F'; grid[15][6] = '#F1C40F';
  }

  // ── Accessories ───────────────────────────────────────────
  if (cfg.accessory === 'hat') {
    for (let c = 5; c <= 10; c++) grid[1][c] = A ?? '#FFFFFF';
    for (let c = 4; c <= 11; c++) grid[2][c] = A ?? '#FFFFFF';
    grid[0][6] = A; grid[0][7] = A; grid[0][8] = A; grid[0][9] = A;
  }
  if (cfg.accessory === 'cap') {
    for (let c = 4; c <= 11; c++) grid[1][c] = A;
    for (let c = 3; c <= 12; c++) grid[2][c] = A;
    // brim
    for (let c = 3; c <= 13; c++) grid[3][c] = A;
  }
  if (cfg.accessory === 'headphones') {
    grid[2][3] = A; grid[3][3] = A; grid[4][3] = A;
    grid[2][12] = A; grid[3][12] = A; grid[4][12] = A;
    for (let c = 4; c <= 11; c++) grid[2][c] = A;
  }
  if (cfg.accessory === 'crown') {
    grid[0][5] = A; grid[0][8] = A; grid[0][11] = A;
    for (let c = 4; c <= 11; c++) grid[1][c] = A;
  }

  return grid;
}

export default function PixelAvatar({ config, imageSrc, size = 80, isActive = false, isSpeaking = false }: PixelAvatarProps) {
  const grid = buildAvatar(config);
  const svgW = W * SCALE;
  const svgH = H * SCALE;
  const displaySize = size;

  return (
    <div
      style={{
        width: displaySize,
        height: displaySize,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: isActive
          ? `drop-shadow(0 0 8px ${isSpeaking ? '#FFD700' : '#fff'})`
          : 'none',
        transition: 'filter 0.3s ease',
        animation: isSpeaking ? 'speakBounce 0.5s ease infinite alternate' : 'none',
      }}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt=""
          style={{
            width: displaySize,
            height: displaySize,
            objectFit: 'contain',
            imageRendering: 'pixelated',
          }}
        />
      ) : (
        <svg
          width={displaySize}
          height={displaySize}
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ imageRendering: 'pixelated' }}
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="crispEdges"
        >
          {grid.map((row, r) =>
            row.map((color, c) =>
              color ? (
                <rect
                  key={`${r}-${c}`}
                  x={c * SCALE}
                  y={r * SCALE}
                  width={SCALE}
                  height={SCALE}
                  fill={color}
                />
              ) : null
            )
          )}
        </svg>
      )}
    </div>
  );
}
