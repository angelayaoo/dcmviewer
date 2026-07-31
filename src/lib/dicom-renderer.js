let _offscreen = null;

function getOffscreen(w, h) {
  if (!_offscreen || _offscreen.width !== w || _offscreen.height !== h) {
    _offscreen = document.createElement('canvas');
    _offscreen.width = w;
    _offscreen.height = h;
  }
  return _offscreen;
}

export function renderDicom(ctx, canvas, pixelData, meta, viewerState) {
  const {
    rows,
    columns,
    bitsStored,
    pixelRepresentation,
    windowCenter,
    windowWidth,
    rescaleSlope,
    rescaleIntercept,
  } = meta;

  const {
    zoom = 1,
    panX = 0,
    panY = 0,
    wc = windowCenter,
    ww = windowWidth,
  } = viewerState;

  const effectiveWw = ww < 1 ? 1 : ww;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();

  ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-columns / 2, -rows / 2);

  const offscreen = getOffscreen(columns, rows);
  const octx = offscreen.getContext('2d');
  const imageData = octx.createImageData(columns, rows);
  const buf = imageData.data;

  const halfWw = effectiveWw / 2;
  const wlMin = wc - halfWw;
  const wlMax = wc + halfWw;
  const wlRange = wlMax - wlMin;

  const maxVal = (1 << bitsStored) - 1;

  for (let i = 0; i < rows * columns; i++) {
    let val = pixelData[i];

    if (bitsStored < 16) {
      val &= maxVal;
    }

    if (pixelRepresentation === 1 && bitsStored > 1) {
      const half = 1 << (bitsStored - 1);
      if (val >= half) {
        val = val - (1 << bitsStored);
      }
    }

    val = val * rescaleSlope + rescaleIntercept;

    let mapped;
    if (val <= wlMin) {
      mapped = 0;
    } else if (val >= wlMax) {
      mapped = 255;
    } else {
      mapped = Math.round(((val - wlMin) / wlRange) * 255);
    }
    mapped = Math.max(0, Math.min(255, mapped));

    const idx = i * 4;
    buf[idx] = mapped;
    buf[idx + 1] = mapped;
    buf[idx + 2] = mapped;
    buf[idx + 3] = 255;
  }

  octx.putImageData(imageData, 0, 0);
  ctx.drawImage(offscreen, 0, 0);
  ctx.restore();
}

export function drawMeasurementOverlay(ctx, canvas, meta, viewerState) {
  const { zoom, panX, panY, measureStart, measureEnd } = viewerState;
  if (measureStart == null || measureEnd == null) return;

  ctx.save();
  ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-meta.columns / 2, -meta.rows / 2);

  const sx = measureStart.x;
  const sy = measureStart.y;
  const ex = measureEnd.x;
  const ey = measureEnd.y;

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2 / zoom;
  ctx.setLineDash([6 / zoom, 4 / zoom]);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(sx, sy, 4 / zoom, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex, ey, 4 / zoom, 0, Math.PI * 2);
  ctx.fill();

  const dx = ex - sx;
  const dy = ey - sy;
  const pixelDist = Math.sqrt(dx * dx + dy * dy);

  let label = `${pixelDist.toFixed(1)} px`;
  if (meta.pixelSpacing) {
    const mmDist = pixelDist * meta.pixelSpacing.row;
    label += ` | ${mmDist.toFixed(2)} mm`;
  }

  const midX = (sx + ex) / 2;
  const midY = (sy + ey) / 2;
  const fontSize = Math.max(12, Math.min(18, 14 / zoom));
  ctx.font = `${fontSize}px -apple-system, sans-serif`;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeText(label, midX + 8 / zoom, midY - 8 / zoom);
  ctx.fillStyle = '#22d3ee';
  ctx.fillText(label, midX + 8 / zoom, midY - 8 / zoom);

  ctx.restore();
}
