const canvas = qs("#limitCanvas");
const ctx = canvas.getContext("2d");
let tableText = "";

const functions = [
  {
    id: "removable",
    title: "(x² - 1)/(x - 1)",
    formula: "f(x) = (x² - 1)/(x - 1)",
    defaultPoint: 1,
    description: "Caso 0/0 con discontinuidad removible. Cerca de x=1 se comporta como x+1.",
    fn: x => (x * x - 1) / (x - 1),
    simplified: x => x + 1,
    domain: x => Math.abs(x - 1) > 1e-9,
    bounds: { xMin: -4, xMax: 5, yMin: -2, yMax: 7 }
  },
  {
    id: "infinite",
    title: "1/(x - 2)",
    formula: "f(x) = 1/(x - 2)",
    defaultPoint: 2,
    description: "Límite infinito con comportamiento distinto a cada lado de x=2.",
    fn: x => 1 / (x - 2),
    domain: x => Math.abs(x - 2) > 1e-9,
    vertical: 2,
    horizontal: 0,
    bounds: { xMin: -4, xMax: 8, yMin: -8, yMax: 8 }
  },
  {
    id: "jump",
    title: "|x|/x",
    formula: "f(x) = |x|/x",
    defaultPoint: 0,
    description: "Los límites laterales son finitos, pero no coinciden.",
    fn: x => Math.abs(x) / x,
    domain: x => Math.abs(x) > 1e-9,
    bounds: { xMin: -5, xMax: 5, yMin: -3, yMax: 3 }
  },
  {
    id: "sinx",
    title: "sen(x)/x",
    formula: "f(x) = sen(x)/x",
    defaultPoint: 0,
    description: "Límite trigonométrico clásico. Al aproximarse a 0, el valor se acerca a 1.",
    fn: x => Math.sin(x) / x,
    simplified: x => Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x,
    domain: x => Math.abs(x) > 1e-9,
    bounds: { xMin: -10, xMax: 10, yMin: -1, yMax: 2 }
  },
  {
    id: "polynomial",
    title: "x² + 2x",
    formula: "f(x) = x² + 2x",
    defaultPoint: 2,
    description: "Función polinómica continua: el límite coincide con f(a).",
    fn: x => x * x + 2 * x,
    domain: () => true,
    bounds: { xMin: -6, xMax: 6, yMin: -5, yMax: 18 }
  }
];

function init() {
  const select = qs("#functionSelect");
  functions.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.title;
    select.appendChild(option);
  });

  select.addEventListener("change", () => {
    const item = selected();
    qs("#pointInput").value = item.defaultPoint;
    analyze();
  });

  qs("#analyzeBtn").addEventListener("click", analyze);
  qs("#copyBtn").addEventListener("click", copyTable);
  analyze();
}

function selected() {
  return functions.find(item => item.id === qs("#functionSelect").value) || functions[0];
}

function valueAt(item, x) {
  if (item.simplified && Math.abs(x - item.defaultPoint) < 1e-8) {
    return item.simplified(x);
  }

  if (!item.domain(x)) return NaN;
  return item.fn(x);
}

function estimateSide(item, a, side) {
  const deltas = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
  const rows = [];
  let last = NaN;

  deltas.forEach(delta => {
    const x = side === "left" ? a - delta : a + delta;
    const y = item.domain(x) ? item.fn(x) : NaN;
    rows.push([format(x, 6), format(y, 6)]);
    last = y;
  });

  return { rows, value: last };
}

function analyze() {
  const item = selected();
  const a = readNumber("#pointInput", item.defaultPoint);

  qs("#formulaBox").textContent = item.formula;
  qs("#descriptionBox").textContent = item.description;

  const left = estimateSide(item, a, "left");
  const right = estimateSide(item, a, "right");
  const classification = classifyPair(left.value, right.value);

  renderResult(classification, left.value, right.value);
  renderTable(left.rows, right.rows);
  drawLimit(item, a, classification);
}

function renderResult(classification, left, right) {
  const box = qs("#resultBox");
  const ok = classification.exists;

  box.className = ok ? "feedback success" : "feedback warning";
  box.innerHTML = `
    Límite por izquierda: <strong>${format(left)}</strong><br>
    Límite por derecha: <strong>${format(right)}</strong><br>
    ${classification.label}${ok ? `: <strong>${format(classification.value)}</strong>` : ""}
  `;
}

function renderTable(leftRows, rightRows) {
  const rows = [];
  for (let i = 0; i < leftRows.length; i++) {
    rows.push([
      leftRows[i][0],
      leftRows[i][1],
      rightRows[i][0],
      rightRows[i][1]
    ]);
  }

  qs("#limitTable").innerHTML = tableFromRows(["x por izquierda", "f(x)", "x por derecha", "f(x)"], rows);
  tableText = [
    "x izquierda\tf(x)\tx derecha\tf(x)",
    ...rows.map(row => row.join("\t"))
  ].join("\n");
}

function drawLimit(item, a, classification) {
  const bounds = item.bounds;
  drawGrid(ctx, canvas, bounds, "Aproximación del límite");

  if (Number.isFinite(item.vertical)) drawDashedLine(ctx, canvas, bounds, "vertical", item.vertical, "#f97316");
  if (Number.isFinite(item.horizontal)) drawDashedLine(ctx, canvas, bounds, "horizontal", item.horizontal, "#7c3aed");

  drawFunction(ctx, canvas, bounds, item.fn, item.domain, "#2563eb", 3);

  if (classification.exists) {
    drawPoint(ctx, canvas, bounds, a, classification.value, "#dc2626", "L");
  }

  ctx.save();
  ctx.fillStyle = "#102033";
  ctx.font = "bold 14px Segoe UI";
  ctx.fillText(`a = ${format(a)}`, 24, 58);
  ctx.restore();
}

async function copyTable() {
  await navigator.clipboard.writeText(tableText);
  qs("#copyBtn").textContent = "Copiado";
  setTimeout(() => qs("#copyBtn").textContent = "Copiar tabla", 1200);
}

init();
