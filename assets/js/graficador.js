const canvas = qs("#graphCanvas");
const ctx = canvas.getContext("2d");

const functions = [
  {
    id: "quad",
    title: "x² - 4",
    formula: "f(x)=x²-4",
    fn: x => x * x - 4,
    domain: () => true,
    description: "Parábola con mínimo en x=0 y cortes aproximados en x=-2 y x=2."
  },
  {
    id: "sqrt",
    title: "√(x+3)",
    formula: "f(x)=√(x+3)",
    fn: x => Math.sqrt(x + 3),
    domain: x => x >= -3,
    description: "Función raíz con dominio x≥-3."
  },
  {
    id: "rational",
    title: "1/(x+1)",
    formula: "f(x)=1/(x+1)",
    fn: x => 1 / (x + 1),
    domain: x => Math.abs(x + 1) > 1e-9,
    vertical: -1,
    horizontal: 0,
    description: "Función racional con asíntota vertical x=-1 y horizontal y=0."
  },
  {
    id: "abs",
    title: "|x-1|",
    formula: "f(x)=|x-1|",
    fn: x => Math.abs(x - 1),
    domain: () => true,
    description: "Función valor absoluto con vértice en x=1."
  }
];

function init() {
  functions.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.title;
    qs("#functionSelect").appendChild(option);
  });

  qs("#drawBtn").addEventListener("click", draw);
  qs("#functionSelect").addEventListener("change", draw);
  draw();
}

function selected() {
  return functions.find(item => item.id === qs("#functionSelect").value) || functions[0];
}

function draw() {
  const item = selected();
  const center = readNumber("#centerInput", 0);
  const amp = Math.max(1, readNumber("#rangeInput", 4));
  const bounds = { xMin: center - amp, xMax: center + amp, yMin: -8, yMax: 12 };

  drawGrid(ctx, canvas, bounds, item.formula);
  if (Number.isFinite(item.vertical)) drawDashedLine(ctx, canvas, bounds, "vertical", item.vertical, "#f97316");
  if (Number.isFinite(item.horizontal)) drawDashedLine(ctx, canvas, bounds, "horizontal", item.horizontal, "#7c3aed");
  drawFunction(ctx, canvas, bounds, item.fn, item.domain, "#2563eb", 3);

  qs("#readBox").className = "feedback success";
  qs("#readBox").textContent = item.description;
  renderTable(item, center, amp);
}

function renderTable(item, center, amp) {
  const rows = [];
  const step = amp / 4;

  for (let i = -4; i <= 4; i++) {
    const x = center + i * step;
    const y = item.domain(x) ? item.fn(x) : NaN;
    rows.push([format(x, 4), format(y, 4)]);
  }

  qs("#valuesTable").innerHTML = tableFromRows(["x", "f(x)"], rows);
}

init();
