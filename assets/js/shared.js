function qs(selector) {
  return document.querySelector(selector);
}

function qsa(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function format(value, digits = 5) {
  if (!Number.isFinite(value)) {
    if (value === Infinity) return "∞";
    if (value === -Infinity) return "-∞";
    return "No definido";
  }

  const rounded = Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  if (Object.is(rounded, -0)) return "0";
  return String(rounded);
}

function readNumber(selector, fallback = 0) {
  const value = Number(qs(selector).value);
  return Number.isFinite(value) ? value : fallback;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function near(a, b, tolerance = 0.05) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tolerance;
}

function classifyPair(left, right) {
  const leftFinite = Number.isFinite(left);
  const rightFinite = Number.isFinite(right);

  if (leftFinite && rightFinite && near(left, right, 0.08)) {
    return { exists: true, value: (left + right) / 2, label: "El límite existe" };
  }

  if ((left === Infinity && right === Infinity) || (left === -Infinity && right === -Infinity)) {
    return { exists: false, value: left, label: "Límite infinito" };
  }

  return { exists: false, value: NaN, label: "El límite bilateral no existe" };
}

function tableFromRows(headers, rows) {
  return `
    <thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>
      ${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}
    </tbody>
  `;
}

function drawGrid(ctx, canvas, bounds, title) {
  const width = canvas.width;
  const height = canvas.height;
  const margin = 58;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = "#e8eff8";
  ctx.lineWidth = 1;

  const xStep = chooseStep(bounds.xMin, bounds.xMax);
  const yStep = chooseStep(bounds.yMin, bounds.yMax);

  for (let x = Math.ceil(bounds.xMin / xStep) * xStep; x <= bounds.xMax; x += xStep) {
    const sx = toScreenX(x, bounds, width, margin);
    ctx.beginPath();
    ctx.moveTo(sx, margin);
    ctx.lineTo(sx, height - margin);
    ctx.stroke();
  }

  for (let y = Math.ceil(bounds.yMin / yStep) * yStep; y <= bounds.yMax; y += yStep) {
    const sy = toScreenY(y, bounds, height, margin);
    ctx.beginPath();
    ctx.moveTo(margin, sy);
    ctx.lineTo(width - margin, sy);
    ctx.stroke();
  }

  ctx.strokeStyle = "#102033";
  ctx.lineWidth = 2;

  const xAxis = toScreenY(0, bounds, height, margin);
  const yAxis = toScreenX(0, bounds, width, margin);

  ctx.beginPath();
  ctx.moveTo(margin, xAxis);
  ctx.lineTo(width - margin, xAxis);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(yAxis, margin);
  ctx.lineTo(yAxis, height - margin);
  ctx.stroke();

  ctx.fillStyle = "#102033";
  ctx.font = "13px Segoe UI";

  for (let x = Math.ceil(bounds.xMin / xStep) * xStep; x <= bounds.xMax; x += xStep) {
    const sx = toScreenX(x, bounds, width, margin);
    if (Math.abs(x) > 0.001) ctx.fillText(format(x, 2), sx - 10, xAxis + 20);
  }

  for (let y = Math.ceil(bounds.yMin / yStep) * yStep; y <= bounds.yMax; y += yStep) {
    const sy = toScreenY(y, bounds, height, margin);
    if (Math.abs(y) > 0.001) ctx.fillText(format(y, 2), yAxis + 8, sy + 4);
  }

  ctx.font = "bold 18px Segoe UI";
  ctx.fillText(title, 22, 34);
  ctx.restore();
}

function chooseStep(min, max) {
  const range = max - min;
  if (range <= 8) return 1;
  if (range <= 16) return 2;
  if (range <= 32) return 4;
  return 5;
}

function toScreenX(x, bounds, width, margin) {
  return margin + ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * (width - margin * 2);
}

function toScreenY(y, bounds, height, margin) {
  return height - margin - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * (height - margin * 2);
}

function drawFunction(ctx, canvas, bounds, fn, domainFn, color = "#2563eb", widthLine = 3) {
  const width = canvas.width;
  const height = canvas.height;
  const margin = 58;
  const samples = 1800;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = widthLine;
  ctx.beginPath();

  let started = false;
  let previousY = null;

  for (let i = 0; i <= samples; i++) {
    const x = bounds.xMin + ((bounds.xMax - bounds.xMin) * i) / samples;

    if (!domainFn(x)) {
      started = false;
      previousY = null;
      continue;
    }

    const y = fn(x);

    if (!Number.isFinite(y) || y < bounds.yMin - 25 || y > bounds.yMax + 25) {
      started = false;
      previousY = null;
      continue;
    }

    if (previousY !== null && Math.abs(y - previousY) > (bounds.yMax - bounds.yMin) * 0.45) {
      started = false;
    }

    const sx = toScreenX(x, bounds, width, margin);
    const sy = toScreenY(y, bounds, height, margin);

    if (!started) {
      ctx.moveTo(sx, sy);
      started = true;
    } else {
      ctx.lineTo(sx, sy);
    }

    previousY = y;
  }

  ctx.stroke();
  ctx.restore();
}

function drawDashedLine(ctx, canvas, bounds, mode, value, color = "#f97316") {
  const width = canvas.width;
  const height = canvas.height;
  const margin = 58;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();

  if (mode === "vertical") {
    const x = toScreenX(value, bounds, width, margin);
    ctx.moveTo(x, margin);
    ctx.lineTo(x, height - margin);
  } else {
    const y = toScreenY(value, bounds, height, margin);
    ctx.moveTo(margin, y);
    ctx.lineTo(width - margin, y);
  }

  ctx.stroke();
  ctx.restore();
}

function drawPoint(ctx, canvas, bounds, x, y, color = "#dc2626", label = "") {
  if (!Number.isFinite(y)) return;
  const width = canvas.width;
  const height = canvas.height;
  const margin = 58;
  const sx = toScreenX(x, bounds, width, margin);
  const sy = toScreenY(y, bounds, height, margin);

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sx, sy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (label) {
    ctx.fillStyle = color;
    ctx.font = "bold 14px Segoe UI";
    ctx.fillText(label, sx + 10, sy - 10);
  }

  ctx.restore();
}
