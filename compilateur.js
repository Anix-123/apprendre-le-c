(function () {
  "use strict";

  var API = "https://godbolt.org/api/compiler/cg132/compile";
  var ARGS = "-std=c17 -O0 -Wall";

  var EXAMPLES = {
    hello: [
      "#include <stdio.h>",
      "",
      "int main(void) {",
      "    printf(\"Bonjour !\\n\");",
      "    return 0;",
      "}"
    ].join("\n"),
    table: [
      "#include <stdio.h>",
      "",
      "int main(void) {",
      "    for (int i = 1; i <= 10; i++) {",
      "        printf(\"7 x %d = %d\\n\", i, 7 * i);",
      "    }",
      "    return 0;",
      "}"
    ].join("\n"),
    pair: [
      "#include <stdio.h>",
      "",
      "int main(void) {",
      "    int n;",
      "    printf(\"Un nombre : \");",
      "    scanf(\"%d\", &n);",
      "",
      "    if (n % 2 == 0) {",
      "        printf(\"%d est pair\\n\", n);",
      "    } else {",
      "        printf(\"%d est impair\\n\", n);",
      "    }",
      "    return 0;",
      "}"
    ].join("\n"),
    somme: [
      "#include <stdio.h>",
      "",
      "int main(void) {",
      "    int n;",
      "    scanf(\"%d\", &n);",
      "",
      "    int somme = 0;",
      "    for (int i = 1; i <= n; i++) {",
      "        somme += i;",
      "    }",
      "    printf(\"Somme de 1 à %d : %d\\n\", n, somme);",
      "    return 0;",
      "}"
    ].join("\n")
  };

  var codeEl = document.getElementById("code");
  var stdinEl = document.getElementById("stdin");
  var outEl = document.getElementById("out");
  var runBtn = document.getElementById("run");
  var statusEl = document.getElementById("status");
  var exampleEl = document.getElementById("example");

  codeEl.value = EXAMPLES.hello;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function showError(text) {
    outEl.textContent = text;
    outEl.classList.add("error");
  }

  /* Le service ajoute des codes de couleur. On les enlève. */
  function clean(text) {
    return String(text || "").replace(/\u001b\[[0-9;]*[A-Za-z]/g, "");
  }

  /* Le service renvoie des morceaux de texte. On les colle. */
  function asText(parts) {
    var text = "";
    if (!parts) {
      return text;
    }
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      text += typeof part === "string" ? part : (part && part.text) || "";
    }
    return text;
  }

  function serviceDown() {
    showError("Le compilateur en ligne ne répond pas. Réessaie plus tard ou installe GCC sur ton ordinateur.");
    setStatus("Service injoignable.");
  }

  async function run() {
    var code = codeEl.value;

    outEl.classList.remove("error");
    outEl.textContent = "";

    if (!code.trim()) {
      outEl.textContent = "Écris du code d'abord.";
      return;
    }

    runBtn.disabled = true;
    setStatus("Compilation en cours…");

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 40000);

    try {
      var res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          source: code,
          options: {
            userArguments: ARGS,
            executeParameters: {
              args: [],
              stdin: stdinEl.value
            },
            filters: {
              execute: true,
              intel: false,
              demangle: false,
              labels: false,
              directives: false,
              commentOnly: false,
              trim: false
            }
          }
        }),
        signal: controller.signal
      });

      if (!res.ok) {
        serviceDown();
        return;
      }

      var data = await res.json();
      var compileText = clean(asText(data.stderr)).trim();

      if (data.timedOut) {
        showError("La compilation a pris trop de temps. Ton code est peut-être trop long.");
        setStatus("Délai dépassé.");
        return;
      }

      if (data.code !== 0) {
        if (compileText) {
          showError(compileText);
        } else {
          showError("La compilation a échoué.");
        }
        setStatus("Erreur de compilation.");
        return;
      }

      var exec = data.execResult;

      if (!exec) {
        serviceDown();
        return;
      }

      if (exec.timedOut) {
        showError("Ton programme a pris trop de temps. Regarde tes boucles : une boucle sans fin bloque le programme.");
        setStatus("Programme arrêté.");
        return;
      }

      var text = clean(asText(exec.stdout)) + clean(asText(exec.stderr));

      if (!text) {
        text = "(Le programme n'a rien affiché.)";
      }

      outEl.textContent = text;

      if (exec.code && exec.code !== 0) {
        setStatus("Le programme a échoué. Code de sortie : " + exec.code + ".");
      } else {
        setStatus("Programme terminé.");
      }
    } catch (e) {
      if (e.name === "AbortError") {
        showError("Le compilateur en ligne met trop de temps à répondre. Réessaie dans un moment.");
        setStatus("Délai dépassé.");
      } else {
        serviceDown();
      }
    } finally {
      clearTimeout(timer);
      runBtn.disabled = false;
    }
  }

  runBtn.addEventListener("click", run);

  exampleEl.addEventListener("change", function () {
    codeEl.value = EXAMPLES[exampleEl.value];
    outEl.textContent = "Le résultat apparaîtra ici.";
    outEl.classList.remove("error");
    setStatus("Prêt.");
  });

  codeEl.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      e.preventDefault();
      var start = codeEl.selectionStart;
      var end = codeEl.selectionEnd;
      codeEl.value = codeEl.value.slice(0, start) + "    " + codeEl.value.slice(end);
      codeEl.selectionStart = codeEl.selectionEnd = start + 4;
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    }
  });
})();
