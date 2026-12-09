const buttons = document.querySelectorAll(".chapter");
const panels = document.querySelectorAll(".panel");
const pcount = document.getElementById("pcount");
const pbar = document.getElementById("pbar");
const total = panels.length;

let read = new Set();

try {
  const saved = JSON.parse(localStorage.getItem("c-read") || "[]");
  if (Array.isArray(saved)) {
    read = new Set(saved.filter((id) => document.getElementById(id)));
  }
} catch (error) {
  read = new Set();
}

function save() {
  try {
    localStorage.setItem("c-read", JSON.stringify([...read]));
  } catch (error) {
    /* storage can be blocked: the page still works */
  }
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
  save();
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

/* Quiz: 3 questions per chapter */

const quizzes = {
  c1: [
    {
      q: "Par quelle fonction commence un programme C ?",
      options: ["printf", "main", "start"],
      answer: 1
    },
    {
      q: "Que fait #include <stdio.h> ?",
      options: ["Elle lance le programme", "Elle crée une variable", "Elle ajoute la bibliothèque d'entrée et de sortie"],
      answer: 2
    },
    {
      q: "Que signifie return 0 à la fin de main ?",
      options: ["Le programme a réussi", "Le programme a échoué", "Il faut toujours mettre 1"],
      answer: 0
    }
  ],
  c2: [
    {
      q: "Quel type garde un nombre à virgule ?",
      options: ["int", "char", "double"],
      answer: 2
    },
    {
      q: "Quel format affiche un int avec printf ?",
      options: ["%d", "%f", "%c"],
      answer: 0
    },
    {
      q: "Pourquoi met-on & devant la variable de scanf ?",
      options: ["Pour la convertir", "Pour donner son adresse", "Pour l'afficher"],
      answer: 1
    }
  ],
  c3: [
    {
      q: "Que donne 7 / 2 avec deux int ?",
      options: ["3.5", "4", "3"],
      answer: 2
    },
    {
      q: "Que donne 7 % 2 ?",
      options: ["1", "3", "0"],
      answer: 0
    },
    {
      q: "Quel opérateur teste l'égalité ?",
      options: ["=", "==", "!="],
      answer: 1
    }
  ],
  c4: [
    {
      q: "Quel mot prend le cas restant dans un if ?",
      options: ["else", "default", "break"],
      answer: 0
    },
    {
      q: "Que teste a && b ?",
      options: ["a ou b est vrai", "a et b sont vrais", "a n'est pas vrai"],
      answer: 1
    },
    {
      q: "Dans un switch, que fait break ?",
      options: ["Il répète le cas", "Il ferme le programme", "Il sort du switch"],
      answer: 2
    }
  ],
  c5: [
    {
      q: "Quelle boucle s'exécute au moins une fois ?",
      options: ["for", "do while", "while"],
      answer: 1
    },
    {
      q: "Que fait i++ ?",
      options: ["Il ajoute 1 à i", "Il multiplie i par 2", "Il remet i à 0"],
      answer: 0
    },
    {
      q: "Que fait continue dans une boucle ?",
      options: ["Il sort de la boucle", "Il passe au tour suivant", "Il arrête le programme"],
      answer: 1
    }
  ],
  c6: [
    {
      q: "Que renvoie une fonction void ?",
      options: ["Rien", "0", "1"],
      answer: 0
    },
    {
      q: "Que fait return dans une fonction ?",
      options: ["Il affiche la valeur", "Il recommence la fonction", "Il renvoie une valeur et termine la fonction"],
      answer: 2
    },
    {
      q: "Où annonce-t-on une fonction écrite après main ?",
      options: ["Après main", "Avant main", "Dans stdio.h"],
      answer: 1
    }
  ],
  c7: [
    {
      q: "Quel est l'indice de la première case d'un tableau ?",
      options: ["1", "0", "-1"],
      answer: 1
    },
    {
      q: "Un tableau de 5 cases va de quel indice à quel indice ?",
      options: ["0 à 4", "1 à 5", "0 à 5"],
      answer: 0
    },
    {
      q: "Que fait C si l'indice sort du tableau ?",
      options: ["Il affiche une erreur", "Il agrandit le tableau", "Il ne vérifie pas : la mémoire peut être abîmée"],
      answer: 2
    }
  ],
  c8: [
    {
      q: "Par quel caractère finit une chaîne ?",
      options: ["'\\0'", "'\\n'", "'.'"],
      answer: 0
    },
    {
      q: "Quelle fonction donne la longueur d'une chaîne ?",
      options: ["strcpy", "strlen", "strcmp"],
      answer: 1
    },
    {
      q: "Comment comparer deux chaînes ?",
      options: ["Avec ==", "Avec =", "Avec strcmp"],
      answer: 2
    }
  ],
  c9: [
    {
      q: "Que donne &x ?",
      options: ["La valeur de x", "L'adresse de x", "Le type de x"],
      answer: 1
    },
    {
      q: "Que fait *p ?",
      options: ["Il lit la valeur à l'adresse p", "Il donne l'adresse de p", "Il crée une variable"],
      answer: 0
    },
    {
      q: "Pourquoi une fonction reçoit-elle int *n ?",
      options: ["Pour copier la valeur", "Pour afficher n", "Pour changer la variable de l'appelant"],
      answer: 2
    }
  ],
  c10: [
    {
      q: "Quel symbole lit un champ d'une structure ?",
      options: ["Le point", "La virgule", "Le deux-points"],
      answer: 0
    },
    {
      q: "À quoi sert typedef ?",
      options: ["À créer une variable", "À donner un nom court au type", "À inclure une bibliothèque"],
      answer: 1
    },
    {
      q: "Peut-on faire un tableau de structures ?",
      options: ["Non", "Seulement avec malloc", "Oui"],
      answer: 2
    }
  ],
  c11: [
    {
      q: "Quel mode efface l'ancien contenu du fichier ?",
      options: ["\"r\"", "\"w\"", "\"a\""],
      answer: 1
    },
    {
      q: "Que faut-il tester après fopen ?",
      options: ["Si le résultat est NULL", "Si le fichier est vide", "Le nombre de lignes"],
      answer: 0
    },
    {
      q: "Quelle fonction ferme un fichier ?",
      options: ["fstop", "close", "fclose"],
      answer: 2
    }
  ],
  c12: [
    {
      q: "Quelle instruction choisit une opération dans la calculatrice ?",
      options: ["for", "switch", "return"],
      answer: 1
    },
    {
      q: "Comment éviter une division par zéro ?",
      options: ["Tester b == 0 avant", "Utiliser %d", "Mettre un break"],
      answer: 0
    },
    {
      q: "Quelle fonction donne un nombre au hasard ?",
      options: ["random", "scan", "rand"],
      answer: 2
    }
  ]
};

function buildQuiz(id, items) {
  const panel = document.getElementById(id);
  if (!panel) return;

  const box = document.createElement("div");
  box.className = "quiz";

  const title = document.createElement("h3");
  title.textContent = "Quiz";
  box.appendChild(title);

  const intro = document.createElement("p");
  intro.className = "quiz-intro";
  intro.textContent = "Trois questions pour vérifier ce que tu as retenu.";
  box.appendChild(intro);

  let score = 0;
  let answered = 0;

  const scoreEl = document.createElement("p");
  scoreEl.className = "q-score";
  scoreEl.textContent = "Score : 0 / 0";

  items.forEach((item, index) => {
    const q = document.createElement("div");
    q.className = "q";

    const text = document.createElement("p");
    text.className = "q-text";
    text.textContent = index + 1 + ". " + item.q;
    q.appendChild(text);

    const result = document.createElement("p");
    result.className = "q-result";
    result.hidden = true;

    item.options.forEach((label, optIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "opt";
      button.textContent = label;

      button.addEventListener("click", () => {
        if (q.dataset.done) return;
        q.dataset.done = "1";
        answered++;

        const all = q.querySelectorAll(".opt");
        all.forEach((b) => {
          b.disabled = true;
        });

        if (optIndex === item.answer) {
          button.classList.add("good");
          result.textContent = "Bonne réponse.";
          score++;
        } else {
          button.classList.add("bad");
          all[item.answer].classList.add("good");
          result.textContent = "Non. La bonne réponse est : " + item.options[item.answer];
        }

        result.hidden = false;
        scoreEl.textContent = "Score : " + score + " / " + answered;
      });

      q.appendChild(button);
    });

    q.appendChild(result);
    box.appendChild(q);
  });

  box.appendChild(scoreEl);

  const pager = panel.querySelector(".pager");
  if (pager) {
    panel.insertBefore(box, pager);
  } else {
    panel.appendChild(box);
  }
}

Object.keys(quizzes).forEach((id) => buildQuiz(id, quizzes[id]));
