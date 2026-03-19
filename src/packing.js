/**
 * Grid packing algorithms for the 3D image grid.
 *
 * Each algorithm returns { items: [...], CHUNK_W, CHUNK_D } where items have:
 *   { img, w, h, x, z, arName, id }
 */

/**
 * Masonry Bin-Pack Layout
 * ───────────────────────
 * Discrete matrix bin-packing with mixed aspect ratios (16:9, 3:4, 4:3).
 * Guarantees zero-gap layouts by using a 1x1 cell fallback.
 */
export function masonryBinPack(projects, opts = {}) {
  const NUM_COLS = opts.cols ?? 12;
  const NUM_ROWS = opts.rows ?? 12;
  const CELL_W = opts.cellW ?? 3.4;
  const CELL_H = opts.cellH ?? 2.5;
  const GAP = opts.gap ?? 0.25;

  const CHUNK_W = NUM_COLS * (CELL_W + GAP);
  const CHUNK_D = NUM_ROWS * (CELL_H + GAP);

  const grid = Array.from({ length: NUM_ROWS }, () =>
    new Array(NUM_COLS).fill(false),
  );
  const items = [];
  let pIdx = 0;

  for (let row = 0; row < NUM_ROWS; row++) {
    for (let col = 0; col < NUM_COLS; col++) {
      if (grid[row][col]) continue;

      const shapes = [
        { w: 2, h: 2, arName: "16:9" },
        { w: 2, h: 1, arName: "16:9" },
        { w: 1, h: 2, arName: "3:4" },
        { w: 1, h: 1, arName: "4:3" },
      ];

      const rShapes = [shapes[0], shapes[1], shapes[2]].sort(
        () => Math.random() - 0.5,
      );
      rShapes.push(shapes[3]);

      for (const s of rShapes) {
        if (col + s.w <= NUM_COLS && row + s.h <= NUM_ROWS) {
          let fits = true;
          for (let r = row; r < row + s.h; r++) {
            for (let c = col; c < col + s.w; c++) {
              if (grid[r][c]) fits = false;
            }
          }

          if (fits) {
            for (let r = row; r < row + s.h; r++) {
              for (let c = col; c < col + s.w; c++) {
                grid[r][c] = true;
              }
            }

            const width = s.w * CELL_W + (s.w - 1) * GAP;
            const depth = s.h * CELL_H + (s.h - 1) * GAP;
            const xCenter = col * (CELL_W + GAP) + width / 2;
            const zCenter = row * (CELL_H + GAP) + depth / 2;

            const proj = projects[pIdx % projects.length];
            items.push({
              img: proj.img,
              w: width,
              h: depth,
              x: xCenter - CHUNK_W / 2,
              z: zCenter - CHUNK_D / 2,
              arName: s.arName,
              id: pIdx++,
            });
            break;
          }
        }
      }
    }
  }

  return { items, CHUNK_W, CHUNK_D };
}

/**
 * Cinematic Row Layout
 * ────────────────────
 * Builds a large rectangular grid block (NUM_ROWS × CARDS_PER_ROW) and
 * distributes projects across every slot with maximum spatial separation.
 *
 * Each project appears multiple times (~3-4×), but the stride-based
 * assignment guarantees the same image is never adjacent to itself.
 * The chunk is large enough that the camera FOV never catches a repeat.
 *
 * The wraparound logic in main.js repeats this entire block infinitely.
 * Each row has a random horizontal stagger for a playful editorial feel.
 */
export function cinematicRowLayout(projects, opts = {}) {
  const NUM_ROWS = opts.rows ?? 10;
  const ROW_H = opts.rowH ?? 2.4;
  const GAP = opts.gap ?? 0.25;
  const CARDS_PER_ROW = opts.cardsPerRow ?? 5;

  // Card aspect — uniform across the grid
  const ASPECT = 16 / 9;
  const CARD_W = ROW_H * ASPECT;
  const AR_NAME = "16:9";

  const N = projects.length; // e.g. 15

  // ── Step 1: Build a spread-out project assignment for all slots ──
  // Both the column stride and the row offset MUST be coprime with N,
  // otherwise the sequence only hits a subset of projects.
  // Find the largest value < N that is coprime with N for maximum spread.
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const findCoprime = (n, near) => {
    for (let i = near; i > 1; i--) {
      if (gcd(i, n) === 1) return i;
    }
    return 1;
  };
  const stride = findCoprime(N, Math.floor(N * 0.618)); // column stride
  const rowShift = findCoprime(N, Math.floor(N * 0.4)); // row-to-row offset

  const assignment = [];

  for (let row = 0; row < NUM_ROWS; row++) {
    const rowStart = (row * rowShift) % N;
    let cursor = rowStart;
    for (let col = 0; col < CARDS_PER_ROW; col++) {
      assignment.push(projects[cursor % N]);
      cursor = (cursor + stride) % N;
    }
  }

  // ── Step 2: Determine chunk dimensions ──
  // CHUNK_W must equal exactly one tile period so wrapped cards land seamlessly.
  // The stagger is a visual offset baked into each card — it doesn't change the period.
  const rowContentWidth = CARDS_PER_ROW * CARD_W + (CARDS_PER_ROW - 1) * GAP;
  const CHUNK_W = rowContentWidth + GAP;
  const CHUNK_D = NUM_ROWS * (ROW_H + GAP);

  // ── Step 3: Place cards with per-row stagger ──
  const items = [];

  for (let row = 0; row < NUM_ROWS; row++) {
    // Random stagger per row: ±2 units for playful offset
    const offset = (Math.random() - 0.5) * 4;

    let cursorX = -rowContentWidth / 2 + offset;
    const zCenter = row * (ROW_H + GAP) + ROW_H / 2 - CHUNK_D / 2;

    for (let col = 0; col < CARDS_PER_ROW; col++) {
      const slotIdx = row * CARDS_PER_ROW + col;
      const proj = assignment[slotIdx];
      const xCenter = cursorX + CARD_W / 2;

      items.push({
        img: proj.img,
        project: proj,
        w: CARD_W,
        h: ROW_H,
        x: xCenter,
        z: zCenter,
        arName: AR_NAME,
        id: slotIdx,
      });

      cursorX += CARD_W + GAP;
    }
  }

  return { items, CHUNK_W, CHUNK_D };
}
