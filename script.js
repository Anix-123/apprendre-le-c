const buttons = document.querySelectorAll(".chapter");
const panels = document.querySelectorAll(".panel");
const pcount = document.getElementById("pcount");
const pbar = document.getElementById("pbar");
const total = panels.length;

/* Small storage helpers: the page still works when storage is blocked. */
function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* ignore: the page still works */
  }
}

/* Reading progress: the ids of the chapters the reader has opened. */
let read = new Set();

const savedRead = load("c-read");
if (Array.isArray(savedRead)) {
  read = new Set(savedRead.filter((id) => document.getElementById(id)));
}

function updateProgress() {
  pcount.textContent = String(read.size);
  pbar.style.width = (read.size / total) * 100 + "%";
}

function show(id, scroll = true) {
  const panel = document.getElementById(id);
  if (!panel) return;

  panels.forEach((p) => p.classList.toggle("active", p === panel));
  buttons.forEach((b) => b.classList.toggle("active", b.dataset.target === id));

  read.add(id);
  save("c-read", [...read]);
  updateProgress();

  if (!scroll) return;

  if (window.innerWidth < 820) {
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => show(button.dataset.target));
});

document.querySelectorAll("[data-goto]").forEach((button) => {
  button.addEventListener("click", () => show(button.dataset.goto));
});

const hash = window.location.hash.replace("#", "");
if (hash && document.getElementById(hash)) {
  show(hash, false);
}

updateProgress();

/* Quiz.
One entry per chapter: [question, [3 answers], index of the good answer] */

const quizzes = {
  c1: [
    ["Par quelle fonction commence un programme C ?", ["printf", "main", "start"], 1],
    ["Que fait #include <stdio.h> ?", ["Elle lance le programme", "Elle crée une variable", "Elle ajoute la bibliothèque d'entrée et de sortie"], 2],
    ["Que signifie return 0 à la fin de main ?", ["Le programme a réussi", "Le programme a échoué", "Il faut toujours mettre 1"], 0]
  ],
  c2: [
    ["Quel type garde un nombre à virgule ?", ["int", "char", "double"], 2],
    ["Quel format affiche un int avec printf ?", ["%d", "%f", "%c"], 0],
    ["Pourquoi met-on & devant la variable de scanf ?", ["Pour la convertir", "Pour donner son adresse", "Pour l'afficher"], 1]
  ],
  c3: [
    ["Que donne 7 / 2 avec deux int ?", ["3.5", "4", "3"], 2],
    ["Que donne 7 % 2 ?", ["1", "3", "0"], 0],
    ["Quel opérateur teste l'égalité ?", ["=", "==", "!="], 1]
  ],
  c4: [
    ["Quel mot prend le cas restant dans un if ?", ["else", "default", "break"], 0],
    ["Que teste a && b ?", ["a ou b est vrai", "a et b sont vrais", "a n'est pas vrai"], 1],
    ["Dans un switch, que fait break ?", ["Il répète le cas", "Il ferme le programme", "Il sort du switch"], 2]
  ],
  c5: [
    ["Quelle boucle s'exécute au moins une fois ?", ["for", "do while", "while"], 1],
    ["Que fait i++ ?", ["Il ajoute 1 à i", "Il multiplie i par 2", "Il remet i à 0"], 0],
    ["Que fait continue dans une boucle ?", ["Il sort de la boucle", "Il passe au tour suivant", "Il arrête le programme"], 1]
  ],
  c6: [
    ["Que renvoie une fonction void ?", ["Rien", "0", "1"], 0],
    ["Que fait return dans une fonction ?", ["Il affiche la valeur", "Il recommence la fonction", "Il renvoie une valeur et termine la fonction"], 2],
    ["Où annonce-t-on une fonction écrite après main ?", ["Après main", "Avant main", "Dans stdio.h"], 1]
  ],
  c7: [
    ["Quel est l'indice de la première case d'un tableau ?", ["1", "0", "-1"], 1],
    ["Un tableau de 5 cases va de quel indice à quel indice ?", ["0 à 4", "1 à 5", "0 à 5"], 0],
    ["Que fait C si l'indice sort du tableau ?", ["Il affiche une erreur", "Il agrandit le tableau", "Il ne vérifie pas : la mémoire peut être abîmée"], 2]
  ],
  c8: [
    ["Par quel caractère finit une chaîne ?", ["'\\0'", "'\\n'", "'.'"], 0],
    ["Quelle fonction donne la longueur d'une chaîne ?", ["strcpy", "strlen", "strcmp"], 1],
    ["Comment comparer deux chaînes ?", ["Avec ==", "Avec =", "Avec strcmp"], 2]
  ],
  c9: [
    ["Que donne &x ?", ["La valeur de x", "L'adresse de x", "Le type de x"], 1],
    ["Que fait *p ?", ["Il lit la valeur à l'adresse p", "Il donne l'adresse de p", "Il crée une variable"], 0],
    ["Pourquoi une fonction reçoit-elle int *n ?", ["Pour copier la valeur", "Pour afficher n", "Pour changer la variable de l'appelant"], 2]
  ],
  c10: [
    ["Quel symbole lit un champ d'une structure ?", ["Le point", "La virgule", "Le deux-points"], 0],
    ["À quoi sert typedef ?", ["À créer une variable", "À donner un nom court au type", "À inclure une bibliothèque"], 1],
    ["Peut-on faire un tableau de structures ?", ["Non", "Seulement avec malloc", "Oui"], 2]
  ],
  c11: [
    ["Quel mode efface l'ancien contenu du fichier ?", ["\"r\"", "\"w\"", "\"a\""], 1],
    ["Que faut-il tester après fopen ?", ["Si le résultat est NULL", "Si le fichier est vide", "Le nombre de lignes"], 0],
    ["Quelle fonction ferme un fichier ?", ["fstop", "close", "fclose"], 2]
  ],
  c12: [
    ["Quelle instruction choisit une opération dans la calculatrice ?", ["for", "switch", "return"], 1],
    ["Comment éviter une division par zéro ?", ["Tester b == 0 avant", "Utiliser %d", "Mettre un break"], 0],
    ["Quelle fonction donne un nombre au hasard ?", ["random", "scan", "rand"], 2]
  ]
};

const escapeHTML = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function quizHTML(items) {
  const questions = items
    .map(
      ([question, options, answer], index) => `
        <div class="q" data-answer="${answer}">
          <p class="q-text">${index + 1}. ${escapeHTML(question)}</p>
          ${options
            .map(
              (label, i) =>
                `<button type="button" class="opt" data-index="${i}">${escapeHTML(label)}</button>`
            )
            .join("")}
          <p class="q-result" hidden></p>
        </div>`
    )
    .join("");

  return `
    <h3>Quiz</h3>
    <p class="quiz-intro">Trois questions pour vérifier ce que tu as retenu.</p>
    ${questions}
    <p class="q-score">Score : 0 / 0</p>`;
}

/* Saved quiz scores: chapter id -> chosen answer for each question (null = not answered). */
const savedScores = load("c-quiz");
const scores =
  savedScores && typeof savedScores === "object" && !Array.isArray(savedScores)
    ? savedScores
    : {};

function updateScore(quiz) {
  const done = [...quiz.querySelectorAll(".q[data-done]")];
  const right = done.filter((q) => q.dataset.chosen === q.dataset.answer).length;
  quiz.querySelector(".q-score").textContent = `Score : ${right} / ${done.length}`;
}

function answer(quiz, question, chosen) {
  const good = Number(question.dataset.answer);
  const options = [...question.querySelectorAll(".opt")];
  const result = question.querySelector(".q-result");

  question.dataset.done = "1";
  question.dataset.chosen = String(chosen);
  options.forEach((option) => (option.disabled = true));
  result.hidden = false;

  if (chosen === good) {
    options[chosen].classList.add("good");
    result.textContent = "Bonne réponse.";
  } else {
    options[chosen].classList.add("bad");
    options[good].classList.add("good");
    result.textContent = "Non. La bonne réponse est : " + options[good].textContent;
  }

  updateScore(quiz);
}

function saveScores(quiz, id) {
  scores[id] = [...quiz.querySelectorAll(".q")].map((q) =>
    q.dataset.done ? Number(q.dataset.chosen) : null
  );
  save("c-quiz", scores);
}

Object.entries(quizzes).forEach(([id, items]) => {
  const panel = document.getElementById(id);
  if (!panel) return;

  const quiz = document.createElement("div");
  quiz.className = "quiz";
  quiz.innerHTML = quizHTML(items);

  quiz.addEventListener("click", (event) => {
    const button = event.target.closest(".opt");
    if (!button) return;

    const question = button.closest(".q");
    if (question.dataset.done) return;

    answer(quiz, question, Number(button.dataset.index));
    saveScores(quiz, id);
  });

  const pager = panel.querySelector(".pager");
  if (pager) {
    panel.insertBefore(quiz, pager);
  } else {
    panel.appendChild(quiz);
  }

  /* Put back the answers already given before the reload. */
  const saved = Array.isArray(scores[id]) ? scores[id] : [];
  [...quiz.querySelectorAll(".q")].forEach((question, index) => {
    if (Number.isInteger(saved[index])) answer(quiz, question, saved[index]);
  });
});
