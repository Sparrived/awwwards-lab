/* Four rendering grammars over one scene.
   Each draw function receives a 2D context already scaled to world space,
   so differences stay in drawing language, not in geometry. */
(function () {
  'use strict';

  const S = window.SCENE;

  const PALETTES = {
    brush: {
      page: '#efe6d4', ink: '#2b2b2b',
      ridge: ['#aebfca', '#9db4b4', '#88a18e'],
      lake: '#8fb3ab', lakeDeep: '#6f978f'
    },
    glyph: { page: '#0b0d10', ink: '#d7dde3', dim: '#5d6874', warm: '#e9dfc8' },
    crt: { page: '#181425', ink: '#ffffff', palette: ['#181425', '#2a2340', '#3f3a5c', '#7d6f95', '#c3b6d9', '#feae34', '#e05a4f', '#6fa8a0'] },
    block: { page: '#f2efe8', ink: '#121212', lake: '#2b59ff', ridge: '#1db954', ridgeAlt: '#3ddc97', field: ['#ffd400', '#ff7a1a'], town: ['#ffffff', '#ff6fae', '#121212'], sky: '#bcd9ff' }
  };

  /* ---------- shared helpers ---------- */

  function path(ctx, pts, close) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
  }

  function ribbon(ctx, r) {
    ctx.beginPath();
    r.line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (let i = r.line.length - 1; i >= 0; i -= 1) {
      const [x, y] = r.line[i];
      ctx.lineTo(x, y + r.depth);
    }
    ctx.closePath();
  }

  function inPoly(x, y, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }

  function lineAt(line, x) {
    for (let i = 1; i < line.length; i += 1) {
      if (line[i][0] >= x) {
        const [x0, y0] = line[i - 1];
        const [x1, y1] = line[i];
        const t = (x - x0) / Math.max(1e-6, x1 - x0);
        return y0 + (y1 - y0) * t;
      }
    }
    return line[line.length - 1][1];
  }

  function placeLabel(ctx, label, style) {
    ctx.save();
    ctx.textAlign = label.anchor;
    ctx.textBaseline = 'middle';
    style(ctx, label);
    ctx.restore();
  }

  function drawPlaneTri(ctx, fill, stroke) {
    ctx.save();
    ctx.translate(S.plane.x, S.plane.y);
    ctx.rotate(S.plane.heading);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, 9);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-12, -9);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- 1. brush ---------- */

  function labelPx(base, min, max) {
    const k = S.renderScale || 1;
    return Math.max(min, Math.min(max, base / k));
  }

  function drawBrush(ctx) {
    const p = PALETTES.brush;

    const ground = ctx.createLinearGradient(0, 0, 0, S.H);
    ground.addColorStop(0, '#f6f0e2');
    ground.addColorStop(0.42, '#f2ead9');
    ground.addColorStop(1, '#e6dcc7');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, S.W, S.H);

    S.ridges.forEach((r, i) => {
      ribbon(ctx, r);
      const g = ctx.createLinearGradient(0, 100 + i * 60, 0, 300 + i * 60);
      g.addColorStop(0, p.ridge[i]);
      g.addColorStop(1, i === 2 ? '#7b9681' : '#c3d0d2');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(62, 80, 92, 0.32)';
      ctx.lineWidth = 1;
      path(ctx, r.line);
      ctx.stroke();

      if (i === 0) {
        ctx.save();
        ribbon(ctx, r);
        ctx.clip();
        const cap = (depth, alpha) => {
          ctx.beginPath();
          r.line.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          for (let k = r.line.length - 1; k >= 0; k -= 1) {
            ctx.lineTo(r.line[k][0], r.line[k][1] + depth);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(247, 250, 251, ${alpha})`;
          ctx.fill();
        };
        cap(22, 0.45);
        cap(9, 0.9);
        ctx.restore();
      }
    });

    /* fields */
    S.fields.forEach((f, i) => {
      path(ctx, f.pts, true);
      ctx.fillStyle = i % 2 ? '#d5c08b' : '#cab57f';
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 100, 60, 0.32)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.save();
      path(ctx, f.pts, true);
      ctx.clip();
      ctx.strokeStyle = 'rgba(150, 126, 78, 0.3)';
      for (let y = 420; y < 600; y += 7) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(S.W, y + 3);
        ctx.stroke();
      }
      ctx.restore();
    });

    /* lake */
    const lg = ctx.createLinearGradient(555, 380, 880, 500);
    lg.addColorStop(0, '#a7c3ba');
    lg.addColorStop(0.55, p.lake);
    lg.addColorStop(1, p.lakeDeep);
    path(ctx, S.lake, true);
    ctx.fillStyle = lg;
    ctx.fill();
    path(ctx, S.shore, true);
    ctx.strokeStyle = 'rgba(238, 246, 241, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    path(ctx, S.lake, true);
    ctx.clip();
    ctx.strokeStyle = 'rgba(246, 251, 248, 0.4)';
    ctx.lineWidth = 1;
    for (let y = 396; y < 496; y += 9) {
      ctx.beginPath();
      ctx.moveTo(536, y);
      for (let x = 536; x <= 902; x += 12) {
        ctx.lineTo(x, y + Math.sin((x + y) / 26) * 1.4);
      }
      ctx.stroke();
    }
    ctx.restore();

    /* town: a soft plate, roads, then blocks */
    ctx.fillStyle = 'rgba(249, 243, 230, 0.72)';
    ctx.fillRect(56, 424, 414, 152);
    ctx.strokeStyle = 'rgba(43, 43, 43, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(56.5, 424.5, 413, 151);

    ctx.save();
    ctx.beginPath();
    ctx.rect(56, 424, 414, 152);
    ctx.clip();
    ctx.strokeStyle = 'rgba(252, 248, 238, 0.95)';
    ctx.lineWidth = 3;
    S.roads.forEach((r) => { path(ctx, r); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(95, 92, 82, 0.24)';
    ctx.lineWidth = 1;
    S.roads.forEach((r) => { path(ctx, r); ctx.stroke(); });
    ctx.restore();
    ctx.strokeStyle = 'rgba(95, 92, 82, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(470, 500);
    ctx.quadraticCurveTo(500, 470, 536, 452);
    ctx.stroke();

    S.blocks.forEach((b) => {
      ctx.fillStyle = b.tone > 0.62 ? '#b6544a' : b.tone > 0.3 ? '#b9a98f' : '#5a6f86';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = 'rgba(255, 250, 240, 0.5)';
      ctx.fillRect(b.x, b.y, b.w, 3);
      if (b.tall) {
        ctx.fillStyle = 'rgba(43, 43, 43, 0.32)';
        ctx.fillRect(b.x + b.w - 4, b.y + 3, 4, b.h - 3);
      }
    });

    drawPlaneTri(ctx, '#a8362c', '#2b2b2b');
    ctx.font = `${labelPx(9, 9, 18)}px ui-monospace, monospace`;
    ctx.fillStyle = 'rgba(43, 43, 43, 0.62)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('FLIGHT 04', S.plane.x + 24, S.plane.y - 16);

    S.labels.forEach((l) => placeLabel(ctx, l, (c, lb) => {
      c.font = `italic 500 ${labelPx(13, 13, 30)}px "Iowan Old Style", Palatino, Georgia, serif`;
      const w = c.measureText(lb.text).width;
      const x = lb.anchor === 'middle' ? lb.x - w / 2 : lb.x;
      c.fillStyle = 'rgba(248, 242, 229, 0.94)';
      c.fillRect(x - 8, lb.y - 11, w + 16, 22);
      c.strokeStyle = 'rgba(43, 43, 43, 0.22)';
      c.lineWidth = 1;
      c.strokeRect(x - 7.5, lb.y - 10.5, w + 15, 21);
      c.fillStyle = 'rgba(43, 43, 43, 0.82)';
      c.fillText(lb.text, x, lb.y);
      c.fillStyle = 'rgba(43, 43, 43, 0.55)';
      c.beginPath();
      c.arc(x - 3, lb.y + 15, 2, 0, 7);
      c.fill();
    }));

    grain(ctx);
  }

  function grain(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.045;
    ctx.fillStyle = '#3d3428';
    for (let i = 0; i < 2600; i += 1) {
      const x = (i * 7919) % S.W;
      const y = (i * 6271) % S.H;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.restore();
  }

  /* ---------- 2. glyph ---------- */

  const ATLAS = ' .:-=+*#%@';

  function drawGlyph(ctx) {
    const p = PALETTES.glyph;
    ctx.fillStyle = p.page;
    ctx.fillRect(0, 0, S.W, S.H);

    const cw = 7;
    const ch = 12;
    ctx.font = '11px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const bands = S.ridges.map((r) => ({ r, top: lineAt(r.line, 0) }));

    for (let y = ch; y < S.H; y += ch) {
      for (let x = cw; x < S.W; x += cw) {
        const cx = x + cw / 2;
        const cy = y + ch / 2;
        let tone = 0.05;
        let glyph = null;

        const tops = S.ridges.map((r) => lineAt(r.line, cx));
        const inField = S.fields.some((f) => inPoly(cx, cy, f.pts));
        const onBand = S.ridges.findIndex((r, i) => cy > tops[i] && cy < tops[i] + r.depth);
        const inLake = inPoly(cx, cy, S.lake);
        const nearLake = !inLake && (
          inPoly(cx, cy - 8, S.lake) || inPoly(cx, cy + 8, S.lake) ||
          inPoly(cx - 7, cy, S.lake) || inPoly(cx + 7, cy, S.lake)
        );

        if (inLake) {
          tone = 0.36 + Math.sin(cx / 18 + cy / 9) * 0.05;
        } else if (inField) {
          tone = 0.54;
        } else if (cy > 446) {
          let onBlock = false;
          for (const b of S.blocks) {
            if (cx > b.x && cx < b.x + b.w && cy > b.y && cy < b.y + b.h) { onBlock = true; break; }
          }
          tone = onBlock ? 0.8 : 0.46;
        } else if (onBand >= 0) {
          const r = S.ridges[onBand];
          tone = 0.92 - (cy - tops[onBand]) / r.depth * 0.24;
        } else if (cy > S.valley.y) {
          tone = 0.5;
        } else {
          tone = 0.05;
        }

        if (cy > tops[0] - 1 && cy < tops[0] + 2) {
          const slope = lineAt(S.ridges[0].line, cx + cw) - tops[0];
          glyph = slope < -0.2 ? '/' : slope > 0.2 ? '\\' : '-';
        }
        if (!glyph) {
          const idx = Math.max(0, Math.min(ATLAS.length - 1, Math.round(tone * (ATLAS.length - 1))));
          glyph = ATLAS[idx];
        }
        if (inLake) glyph = '~';
        else if (nearLake) glyph = '+';
        if (glyph === ' ') continue;

        ctx.fillStyle = glyph === '~' || tone > 0.6 ? p.ink : p.dim;
        ctx.fillText(glyph, cx, cy);
      }
    }

    /* ruler frame */
    ctx.strokeStyle = 'rgba(215, 221, 227, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(28.5, 28.5, S.W - 57, S.H - 57);
    ctx.fillStyle = p.dim;
    ctx.font = '10px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('GRID 42 / 26', 40, 46);

    S.labels.forEach((l) => placeLabel(ctx, l, (c, lb) => {
      c.font = `${labelPx(10, 10, 20)}px ui-monospace, monospace`;
      const text = `[ ${lb.text} ]`;
      const w = c.measureText(text).width;
      const x = lb.anchor === 'middle' ? lb.x - w / 2 : lb.x;
      c.fillStyle = 'rgba(11, 13, 16, 0.92)';
      c.fillRect(x - 4, lb.y - 8, w + 8, 16);
      c.fillStyle = p.warm;
      c.fillText(text, x, lb.y);
    }));

    drawPlaneGlyph(ctx, p.warm);
    ctx.font = '9px ui-monospace, monospace';
    ctx.fillStyle = p.dim;
    ctx.textAlign = 'left';
    ctx.fillText('F04', S.plane.x + 16, S.plane.y - 12);
    void bands;
  }

  function drawPlaneGlyph(ctx, color) {
    ctx.save();
    ctx.translate(S.plane.x, S.plane.y);
    ctx.rotate(S.plane.heading);
    ctx.fillStyle = color;
    ctx.font = '13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('>>', 0, 0);
    ctx.restore();
  }

  /* ---------- 3. CRT ---------- */

  function drawCrt(ctx, w, h) {
    if (!drawCrt.buffer) drawCrt.buffer = document.createElement('canvas');
    const buf = drawCrt.buffer;
    const f = S.fit || { s: Math.max(w / S.W, h / S.H), ox: 0, oy: 0 };
    const fpx = Math.max(9, Math.min(20, 9 / f.s));
    const scale = 0.3;
    buf.width = Math.round(S.W * scale);
    buf.height = Math.round(S.H * scale);
    const b = buf.getContext('2d');
    const pal = PALETTES.crt.palette;

    b.setTransform(1, 0, 0, 1, 0, 0);
    b.fillStyle = pal[0];
    b.fillRect(0, 0, buf.width, buf.height);

    b.setTransform(scale, 0, 0, scale, 0, 0);
    b.imageSmoothingEnabled = false;

    S.ridges.forEach((r, i) => {
      ribbon(b, r);
      b.fillStyle = [pal[3], pal[2], pal[1]][i];
      b.fill();
      b.strokeStyle = pal[0];
      b.lineWidth = 2;
      path(b, r.line);
      b.stroke();
      b.save();
      ribbon(b, r);
      b.clip();
      b.fillStyle = pal[4];
      b.globalAlpha = 0.45;
      b.beginPath();
      r.line.forEach(([x, y], k) => (k ? b.lineTo(x, y) : b.moveTo(x, y)));
      for (let k = r.line.length - 1; k >= 0; k -= 1) {
        b.lineTo(r.line[k][0], r.line[k][1] + (i ? 5 : 9));
      }
      b.closePath();
      b.fill();
      b.globalAlpha = 1;
      b.restore();
    });

    S.fields.forEach((f, i) => {
      path(b, f.pts, true);
      b.fillStyle = i % 2 ? pal[2] : pal[3];
      b.fill();
      b.strokeStyle = pal[0];
      b.lineWidth = 1.5;
      b.stroke();
    });

    path(b, S.lake, true);
    b.fillStyle = pal[7];
    b.fill();
    b.strokeStyle = pal[4];
    b.lineWidth = 1.5;
    b.stroke();

    b.strokeStyle = pal[2];
    b.lineWidth = 2;
    S.roads.forEach((r) => { path(b, r); b.stroke(); });

    S.blocks.forEach((bl) => {
      b.fillStyle = bl.tone > 0.55 ? pal[5] : bl.tone > 0.3 ? pal[4] : pal[3];
      b.fillRect(bl.x, bl.y, bl.w, bl.h);
    });

    b.fillStyle = pal[5];
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    b.font = `${fpx}px ui-monospace, monospace`;
    S.labels.forEach((l) => {
      const w = b.measureText(l.text).width;
      const x = l.anchor === 'middle' ? l.x - w / 2 : l.x;
      b.fillStyle = pal[0];
      b.fillRect(x - 4, l.y - 9, w + 8, 18);
      b.fillStyle = pal[5];
      b.fillText(l.text, x, l.y);
      b.fillRect(x, l.y + 9, w, 1);
    });

    b.save();
    b.translate(S.plane.x, S.plane.y);
    b.rotate(S.plane.heading);
    b.fillStyle = pal[6];
    b.beginPath();
    b.moveTo(16, 0);
    b.lineTo(-10, 8);
    b.lineTo(-3, 0);
    b.lineTo(-10, -8);
    b.closePath();
    b.fill();
    b.restore();
    b.fillStyle = pal[5];
    b.font = `${Math.max(8, fpx - 1)}px ui-monospace, monospace`;
    b.textAlign = 'left';
    b.fillText('F04', S.plane.x + 18, S.plane.y - 12);

    const rx = f.ox;
    const ry = f.oy;
    const rw = S.W * f.s;
    const rh = S.H * f.s;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = pal[0];
    ctx.fillRect(rx, ry, rw, rh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, buf.width, buf.height, rx, ry, rw, rh);

    ctx.fillStyle = 'rgba(6, 4, 12, 0.22)';
    for (let y = ry; y < ry + rh; y += 3) ctx.fillRect(rx, y, rw, 1);
    const v = ctx.createRadialGradient(rx + rw / 2, ry + rh / 2, Math.min(rw, rh) * 0.35, rx + rw / 2, ry + rh / 2, Math.max(rw, rh) * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = v;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();
  }

  /* ---------- 4. block ---------- */

  function drawBlock(ctx) {
    const p = PALETTES.block;
    ctx.fillStyle = p.page;
    ctx.fillRect(0, 0, S.W, S.H);

    const sky = ctx.createLinearGradient(0, 0, 0, 280);
    sky.addColorStop(0, '#cfe4ff');
    sky.addColorStop(1, p.sky);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, S.W, 300);

    S.ridges.forEach((r, i) => {
      ribbon(ctx, r);
      ctx.fillStyle = i === 0 ? p.ridgeAlt : p.ridge;
      ctx.fill();
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ribbon(ctx, r);
      ctx.clip();
      ctx.strokeStyle = 'rgba(18, 18, 18, 0.38)';
      ctx.lineWidth = 1.5;
      for (let x = -160; x < S.W + 160; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 660);
        ctx.lineTo(x + 320, 40);
        ctx.stroke();
      }
      ctx.restore();
    });

    S.fields.forEach((f, i) => {
      path(ctx, f.pts, true);
      ctx.fillStyle = p.field[i % p.field.length];
      ctx.fill();
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    path(ctx, S.lake, true);
    ctx.fillStyle = p.lake;
    ctx.fill();
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 3;
    ctx.stroke();

    /* town plate keeps the district legible over the ridge hatch */
    ctx.fillStyle = p.page;
    ctx.fillRect(56, 424, 414, 152);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 424, 414, 152);

    ctx.save();
    ctx.beginPath();
    ctx.rect(56, 424, 414, 152);
    ctx.clip();
    S.roads.forEach((r) => {
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 4;
      path(ctx, r);
      ctx.stroke();
      ctx.strokeStyle = p.page;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.restore();
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(470, 500);
    ctx.quadraticCurveTo(500, 470, 536, 452);
    ctx.stroke();

    S.blocks.forEach((b, i) => {
      const face = p.town[i % p.town.length];
      const depth = b.tall ? 8 : 4;
      ctx.fillStyle = p.ink;
      ctx.fillRect(b.x + 2, b.y + 2, b.w, b.h);
      ctx.fillStyle = face;
      ctx.fillRect(b.x - 2, b.y - 2, b.w, b.h - depth);
      if (b.tall) {
        ctx.fillStyle = p.ink;
        ctx.beginPath();
        ctx.moveTo(b.x - 2, b.y - 2);
        ctx.lineTo(b.x - 6, b.y - 6);
        ctx.lineTo(b.x + b.w - 6, b.y - 6);
        ctx.lineTo(b.x + b.w - 2, b.y - 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - 2, b.y - 2, b.w, b.h - depth);
    });

    S.labels.forEach((l) => placeLabel(ctx, l, (c, lb) => {
      c.font = `900 ${labelPx(12, 12, 24)}px "Helvetica Neue", Arial, sans-serif`;
      const width = c.measureText(lb.text).width;
      const x = lb.anchor === 'middle' ? lb.x - width / 2 : lb.x;
      c.fillStyle = p.ink;
      c.fillRect(x - 5, lb.y - 10, width + 10, 20);
      c.fillStyle = '#ffffff';
      c.fillText(lb.text, x, lb.y);
    }));

    ctx.save();
    ctx.translate(S.plane.x, S.plane.y);
    ctx.rotate(S.plane.heading);
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, 11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-14, -11);
    ctx.closePath();
    ctx.fillStyle = '#ffd400';
    ctx.fill();
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    ctx.font = `900 ${labelPx(10, 10, 20)}px "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const fw = ctx.measureText('FLIGHT 04').width;
    ctx.fillStyle = p.ink;
    ctx.fillRect(S.plane.x + 24, S.plane.y - 24, fw + 8, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('FLIGHT 04', S.plane.x + 28, S.plane.y - 17);
  }

  window.GRAMMARS = {
    brush: { draw: drawBrush, palette: PALETTES.brush },
    glyph: { draw: drawGlyph, palette: PALETTES.glyph },
    crt: { draw: drawCrt, palette: PALETTES.crt },
    block: { draw: drawBlock, palette: PALETTES.block }
  };
}());
