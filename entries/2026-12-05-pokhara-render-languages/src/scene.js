/* The single scene every grammar must keep recognisable.
   World space is 1000 × 620; renderers scale it to the viewport. */
(function () {
  'use strict';

  const W = 1000;
  const H = 620;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rand = mulberry32(20261205);

  /* A ridge is a peak list resampled into a dense polyline plus a
     ribbon depth, so every grammar draws the same silhouette instead
     of inventing its own hills. */
  function ridge(points, depth) {
    const out = [];
    for (let i = 0; i < points.length - 1; i += 1) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const steps = Math.max(6, Math.round((x1 - x0) / 7));
      for (let s = 0; s < steps; s += 1) {
        const t = s / steps;
        const ease = (1 - Math.cos(t * Math.PI)) / 2;
        const wobble = Math.sin(t * Math.PI * 3 + i) * 2.2;
        out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * ease + wobble]);
      }
    }
    out.push(points[points.length - 1].slice());
    return { line: out, depth };
  }

  const ridges = [
    ridge([[0, 246], [90, 146], [180, 200], [300, 96], [420, 164], [540, 104], [660, 168],
      [780, 116], [900, 174], [1000, 138]], 118),
    ridge([[0, 344], [120, 304], [260, 336], [400, 282], [520, 324], [640, 286], [760, 332],
      [880, 300], [1000, 330]], 96),
    ridge([[0, 424], [110, 398], [240, 428], [360, 404], [470, 436], [540, 414]], 82)
  ];

  const valley = { y: 396 };

  const lake = [
    [540, 402], [600, 386], [660, 394], [720, 380], [790, 392], [850, 382], [892, 412],
    [902, 450], [880, 484], [820, 502], [760, 494], [700, 500], [640, 488], [590, 464],
    [556, 438], [540, 418]
  ];

  const shore = [
    [566, 410], [620, 400], [676, 408], [728, 398], [786, 406], [838, 402], [868, 424],
    [872, 452], [850, 474], [796, 484], [738, 480], [682, 486], [630, 470], [592, 450],
    [570, 430]
  ];

  /* Town blocks: regular grid, but each block keeps a stable footprint. */
  const blocks = [];
  const roads = [];
  const cols = 7;
  const rows = 3;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x = 78 + c * 48 + (r % 2 ? 8 : 0);
      const y = 448 + r * 38;
      const w = 26 + rand() * 12;
      const h = 20 + rand() * 8;
      if (x + w > 442 || y + h > 596) continue;
      blocks.push({ x, y, w, h, tone: rand(), tall: rand() > 0.72 });
    }
  }
  for (let r = 0; r <= rows; r += 1) {
    roads.push([[66, 436 + r * 38], [450, 432 + r * 38]]);
  }
  for (let c = 0; c <= cols; c += 1) {
    roads.push([[66 + c * 48, 434], [66 + c * 48, 602]]);
  }
  roads.push([[444, 600], [486, 542], [512, 500], [534, 470]]);
  roads.push([[66, 602], [180, 576], [286, 592], [398, 568]]);

  /* Terraced fields stay in the valley or on its lower shoulders. */
  const fields = [
    { pts: [[754, 512], [846, 500], [928, 520], [908, 568], [818, 578], [766, 550]], tone: 0.2 },
    { pts: [[932, 486], [996, 476], [1000, 526], [956, 540]], tone: 0.55 },
    { pts: [[30, 436], [122, 424], [162, 450], [134, 480], [40, 470]], tone: 0.7 },
    { pts: [[484, 432], [556, 422], [580, 454], [498, 464]], tone: 0.32 }
  ];

  const labels = [
    { id: 'ridge', text: 'KESTREL RIDGE', x: 244, y: 172, anchor: 'start' },
    { id: 'lake', text: 'STILLWATER LAKE', x: 716, y: 440, anchor: 'middle' },
    { id: 'mill', text: 'MILL QUARTER', x: 236, y: 440, anchor: 'middle' }
  ];

  const plane = { x: 524, y: 330, heading: -0.24 };

  window.SCENE = { W, H, ridges, valley, lake, shore, blocks, roads, fields, labels, plane };
}());
