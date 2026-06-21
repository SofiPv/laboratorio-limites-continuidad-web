const canvas = qs("#continuityCanvas");
const ctx = canvas.getContext("2d");

const cases = [
  {
    id: "continuous",
    title: "Polinómica continua",
    formula: "f(x)=x²-2x+1 en a=2",
    a: 2,
    fn: x => x * x - 2 * x + 1,
    domain: () => true,
    value: x => x * x - 2 * x + 1,
    limit: 1,
    type: "Continua",
    bounds: { xMin: -4, xMax: 6, yMin: -2, yMax: 12 }
  },
  {
    id: "removable",
    title: "Removible",
    formula: "f(x)=(x²-1)/(x-1), pero f(1)=0",
    a: 1,
    fn: x => (x * x - 1) / (x - 1),
    domain: x => Math.abs(x - 1) > 1e-9,
    value: x => x === 1 ? 0 : (x * x - 1) / (x - 1),
    limit: 2,
    type: "Discontinuidad removible",
    bounds: { xMin: -4, xMax: 5, yMin: -2, yMax: 7 }
  },
  {
    id: "jump",
    title: "Salto",
    formula: "f(x)=-1 si x<0; f(x)=1 si x≥0",
    a: 0,
    fn: x => x < 0 ? -1 : 1,
    domain: () => true,
    value: x => x < 0 ? -1 : 1,
    left: -1,
    right: 1,
    limit: NaN,
    type: "Discontinuidad de salto",
    bounds: { xMin: -5, xMax: 5, yMin: -3, yMax: 3 }
  },
  {
    id: "infinite",
    title: "Infinita",
    formula: "f(x)=1/(x-2) en a=2",
    a: 2,
    fn: x => 1 / (x - 2),
    domain: x => Math.abs(x - 2) > 1e-9,
    value: () => NaN,
    left: -Infinity,
    right: Infinity,
    limit: NaN,
    type: "Discontinuidad infinita",
    vertical: 2,
    bounds: { xMin: -4, xMax: 8, yMin: -8, yMax: 8 }
  }
];

function init() {
  const select = qs("#caseSelect");
  cases.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.title;
    select.appendChild(option);
  });

  select.addEventListener("change", evaluate);
  qs("#checkBtn").addEventListener("click", evaluate);
  evaluate();
}

function selected() {
  return cases.find(item => item.id === qs("#caseSelect").value) || cases[0];
}

function evaluate() {
  const item = selected();
  const a = item.a;
  const fValue = item.value(a);
  const left = Number.isFinite(item.left) || item.left === Infinity || item.left === -Infinity
    ? item.left
    : estimate(item, a, "left");
  const right = Number.isFinite(item.right) || item.right === Infinity || item.right === -Infinity
    ? item.right
    : estimate(item, a, "right");
  const pair = classifyPair(left, right);
  const limitExists = Number.isFinite(item.limit) || pair.exists;
  const limitValue = Number.isFinite(item.limit) ? item.limit : pair.value;

  const c1 = Number.isFinite(fValue);
  const c2 = limitExists && Number.isFinite(limitValue);
  const c3 = c1 && c2 && near(fValue, limitValue, 0.08);
  const continuous = c1 && c2 && c3;

  qs("#formulaBox").textContent = item.formula;
  qs("#pointBox").innerHTML = `a = <strong>${format(a)}</strong><br>f(a) = <strong>${format(fValue)}</strong>`;

  renderConditions([
    ["f(a) está definida", c1, c1 ? `f(${format(a)}) = ${format(fValue)}` : "La función no está definida en a."],
    ["El límite existe", c2, c2 ? `lim f(x) = ${format(limitValue)}` : `Izquierda: ${format(left)}, derecha: ${format(right)}`],
    ["El límite coincide con f(a)", c3, c3 ? "Se cumple lim f(x)=f(a)." : "El valor funcional no coincide con el límite."]
  ]);

  qs("#classificationBox").className = continuous ? "feedback success" : "feedback warning";
  qs("#classificationBox").innerHTML = `<strong>${continuous ? "Continua" : item.type}</strong><br>${continuous ? "Cumple las tres condiciones." : "No cumple las tres condiciones de continuidad."}`;

  drawContinuity(item, a, fValue, limitValue);
}

function estimate(item, a, side) {
  const delta = 0.0001;
  const x = side === "left" ? a - delta : a + delta;
  return item.domain(x) ? item.fn(x) : NaN;
}

function renderConditions(conditions) {
  qs("#conditionsGrid").innerHTML = conditions.map(([title, ok, detail]) => `
    <article class="condition-item">
      <span class="condition-mark ${ok ? "ok" : "bad"}">${ok ? "✓" : "×"}</span>
      <div>
        <strong>${title}</strong>
        <p>${detail}</p>
      </div>
    </article>
  `).join("");
}

function drawContinuity(item, a, fValue, limitValue) {
  const bounds = item.bounds;
  drawGrid(ctx, canvas, bounds, "Continuidad en un punto");

  if (Number.isFinite(item.vertical)) {
    drawDashedLine(ctx, canvas, bounds, "vertical", item.vertical, "#f97316");
  }

  drawFunction(ctx, canvas, bounds, item.fn, item.domain, "#2563eb", 3);

  if (Number.isFinite(limitValue)) {
    drawPoint(ctx, canvas, bounds, a, limitValue, "#f97316", "lim");
  }

  if (Number.isFinite(fValue)) {
    drawPoint(ctx, canvas, bounds, a, fValue, "#dc2626", "f(a)");
  }
}

init();
