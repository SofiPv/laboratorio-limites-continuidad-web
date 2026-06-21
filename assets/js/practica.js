const questions = [
  {
    prompt: "Para que exista el límite bilateral en x=a, ¿qué debe ocurrir?",
    options: ["Sólo debe existir f(a)", "Los límites laterales deben coincidir", "La función debe ser polinómica", "El límite siempre existe"],
    correct: "Los límites laterales deben coincidir",
    explanation: "El límite bilateral existe cuando el límite por izquierda y por derecha tienen el mismo valor."
  },
  {
    prompt: "¿Cuáles son las tres condiciones de continuidad en a?",
    options: ["f(a) definida, límite existe y lim f(x)=f(a)", "Sólo f(a) definida", "Sólo derivada existe", "Sólo gráfica sin cortes"],
    correct: "f(a) definida, límite existe y lim f(x)=f(a)",
    explanation: "Continuidad en un punto exige valor funcional, límite existente e igualdad entre ambos."
  },
  {
    prompt: "Si una función tiene hueco en x=a pero el límite existe, ¿qué tipo de discontinuidad es?",
    options: ["Removible", "De salto", "Infinita", "Horizontal"],
    correct: "Removible",
    explanation: "La discontinuidad removible se corrige redefiniendo el valor en el punto."
  },
  {
    prompt: "Una asíntota vertical suele aparecer cuando:",
    options: ["El denominador se acerca a 0 y la función crece sin límite", "La función vale 0", "La función es constante", "Los límites laterales son iguales y finitos"],
    correct: "El denominador se acerca a 0 y la función crece sin límite",
    explanation: "En funciones racionales, un denominador cercano a cero puede producir crecimiento infinito."
  },
  {
    prompt: "En una función racional con grados iguales, la asíntota horizontal se obtiene con:",
    options: ["El cociente de coeficientes principales", "La suma de todos los términos", "El valor de x", "La raíz del denominador"],
    correct: "El cociente de coeficientes principales",
    explanation: "Cuando los grados son iguales, la razón de coeficientes líderes da la asíntota horizontal."
  },
  {
    prompt: "Si el límite por izquierda es -1 y el límite por derecha es 1, entonces:",
    options: ["El límite bilateral no existe", "El límite vale 0", "La función es continua", "Hay asíntota horizontal"],
    correct: "El límite bilateral no existe",
    explanation: "Los límites laterales deben coincidir; si no coinciden, no hay límite bilateral."
  }
];

function renderQuiz() {
  qs("#quizArea").innerHTML = questions.map((question, index) => `
    <article class="quiz-question">
      <h3>Pregunta ${index + 1}</h3>
      <p>${question.prompt}</p>
      <div class="quiz-options">
        ${question.options.map(option => `
          <label>
            <input type="radio" name="q-${index}" value="${escapeHtml(option)}">
            <span>${option}</span>
          </label>
        `).join("")}
      </div>
    </article>
  `).join("");

  qs("#resultBox").className = "feedback";
  qs("#resultBox").textContent = "Responde todas las preguntas y presiona Calificar.";
}

function gradeQuiz() {
  let score = 0;
  const feedback = [];

  questions.forEach((question, index) => {
    const selected = document.querySelector(`input[name="q-${index}"]:checked`);
    const answer = selected ? selected.value : "";
    const ok = answer === question.correct;

    if (ok) score++;

    feedback.push(`${ok ? "✅" : "❌"} Pregunta ${index + 1}: ${ok ? "correcta" : `respuesta correcta: ${question.correct}`}. ${question.explanation}`);
  });

  const percent = Math.round((score / questions.length) * 100);
  qs("#resultBox").className = percent >= 70 ? "feedback success" : "feedback warning";
  qs("#resultBox").innerHTML = `Puntaje: <strong>${score}/${questions.length}</strong> (${percent}%).<br><br>${feedback.join("<br>")}`;
}

qs("#gradeBtn").addEventListener("click", gradeQuiz);
qs("#resetBtn").addEventListener("click", renderQuiz);
renderQuiz();
