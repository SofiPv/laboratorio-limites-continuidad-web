const canvas = qs("#asymptoteCanvas");
const ctx = canvas.getContext("2d");

const cases = [
  {
    id: "one",
    title: "1/(x-2)",
    formula: "f(x)=1/(x-2)",
    fn: x => 1 / (x - 2),
    domain: x => Math.abs(x - 2) > 1e-9,
    vertical: [2],
    horizontal: 0,
    oblique: null,
    excluded: "x ≠ 2",
    steps: ["El denominador se hace cero en x=2.", "Como el numerador no se anula ahí, hay asíntota vertical x=2.", "Como el grado del denominador es mayor, la asíntota horizontal es y=0."],
    bounds: { xMin: -4, xMax: 8, yMin: -8, yMax: 8 }
  },
  {
    id: "ratio",
    title: "(2x+1)/(x-3)",
    formula: "f(x)=(2x+1)/(x-3)",
    fn: x => (2 * x + 1) / (x - 3),
    domain: x => Math.abs(x - 3) > 1e-9,
    vertical: [3],
    horizontal: 2,
    oblique: null,
    excluded: "x ≠ 3",
    steps: ["El denominador se hace cero en x=3.", "Los grados del numerador y denominador son iguales.", "La asíntota horizontal es el cociente de coeficientes principales: y=2."],
    bounds: { xMin: -4, xMax: 9, yMin: -8, yMax: 8 }
  },
  {
    id: "oblique",
    title: "(x²+1)/(x-1)",
    formula: "f(x)=(x²+1)/(x-1)",
    fn: x => (x * x + 1) / (x - 1),
    domain: x => Math.abs(x - 1) > 1e-9,
    vertical: [1],
    horizontal: null,
    oblique: x => x + 1,
    obliqueText: "y = x + 1",
    excluded: "x ≠ 1",
    steps: ["El denominador se anula en x=1 y el numerador no.", "Hay asíntota vertical x=1.", "Como el grado del numerador supera por 1 al del denominador, hay asíntota oblicua.", "División: (x²+1)/(x-1)=x+1+2/(x-1)."],
    bounds: { xMin: -6, xMax: 8, yMin: -8, yMax: 12 }
  },
  {
    id: "removable",
    title: "(x²-4)/(x-2)",
    formula: "f(x)=(x²-4)/(x-2)",
    fn: x => (x * x - 4) / (x - 2),
    domain: x => Math.abs(x - 2) > 1e-9,
    vertical: [],
    horizontal: null,
    oblique: x => x + 2,
    obliqueText: "y = x + 2",
    excluded: "x ≠ 2",
    removable: 2,
    steps: ["Factorización: x²-4=(x-2)(x+2).", "Se cancela el factor x-2.", "En x=2 hay hueco, no asíntota vertical.", "La función coincide con y=x+2 excepto en x=2."],
    bounds: { xMin: -5, xMax: 7, yMin: -4, yMax: 10 }
  },
  {
    id: "horizontal3",
    title: "(3x²+1)/(x²+1)",
    formula: "f(x)=(3x²+1)/(x²+1)",
    fn: x => (3 * x * x + 1) / (x * x + 1),
    domain: () => true,
    vertical: [],
    horizontal: 3,
    oblique: null,
    excluded: "Sin restricciones reales",
    steps: ["El denominador x²+1 no se anula en números reales.", "Los grados son iguales.", "La asíntota horizontal es el cociente de coeficientes principales: y=3."],
    bounds: { xMin: -8, xMax: 8, yMin: -1, yMax: 5 }
  }
];

function init() {
  cases.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.title;
    qs("#caseSelect").appendChild(option);
  });

  qs("#caseSelect").addEventListener("change", analyze);
  qs("#analyzeBtn").addEventListener("click", analyze);
  analyze();
}

function selected() {
  return cases.find(item => item.id === qs("#caseSelect").value) || cases[0];
}

function analyze() {
  const item = selected();

  qs("#verticalStat").textContent = item.vertical.length ? item.vertical.map(v => `x=${format(v)}`).join(", ") : "No hay";
  qs("#horizontalStat").textContent = Number.isFinite(item.horizontal) ? `y=${format(item.horizontal)}` : "No hay";
  qs("#obliqueStat").textContent = item.obliqueText || "No hay";
  qs("#domainStat").textContent = item.excluded;
  qs("#summaryBox").className = "feedback success";
  qs("#summaryBox").innerHTML = `<strong>${item.formula}</strong><br>${item.steps[0]}`;
  qs("#stepsBox").textContent = item.steps.join("\n");

  drawAsymptote(item);
}

function drawAsymptote(item) {
  const bounds = item.bounds;
  drawGrid(ctx, canvas, bounds, "Asíntotas");

  item.vertical.forEach(v => drawDashedLine(ctx, canvas, bounds, "vertical", v, "#f97316"));

  if (Number.isFinite(item.horizontal)) {
    drawDashedLine(ctx, canvas, bounds, "horizontal", item.horizontal, "#7c3aed");
  }

  if (item.oblique) {
    drawFunction(ctx, canvas, bounds, item.oblique, () => true, "#7c3aed", 2);
  }

  drawFunction(ctx, canvas, bounds, item.fn, item.domain, "#2563eb", 3);

  if (Number.isFinite(item.removable)) {
    drawPoint(ctx, canvas, bounds, item.removable, item.oblique(item.removable), "#dc2626", "hueco");
  }
}

init();
