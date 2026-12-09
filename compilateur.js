(function () {
  "use strict";

  var API = "https://wandbox.org/api/compile.json";
  var COMPILER = "gcc-13.2.0-c";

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
    var timer = setTimeout(function () { controller.abort(); }, 30000);

    try {
      var res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: COMPILER,
          code: code,
          stdin: stdinEl.value
        }),
        signal: controller.signal
      });

      if (!res.ok) { throw new Error("HTTP " + res.status); }

      var data = await res.json();
      var compileError = (data.compiler_error || "").trim();

      if (compileError) {
        showError(data.compiler_error);
        setStatus("Erreur de compilation.");
        return;
      }

      var text = (data.program_output || "") + (data.program_error || "");

      if (!text) {
        text = (data.compiler_message || "").trim() || "(Le programme n'a rien affiché.)";
      }

      outEl.textContent = text;

      if (data.status && data.status !== "0") {
        setStatus("Le programme a échoué. Code de sortie : " + data.status + ".");
      } else {
        setStatus("Programme terminé.");
      }
    } catch (e) {
      if (e.name === "AbortError") {
        showError("Le serveur ne répond pas. Réessaie dans un moment.");
        setStatus("Délai dépassé.");
      } else {
        showError("Impossible de joindre le compilateur en ligne (wandbox.org).\nVérifie ta connexion Internet, puis réessaie.\nTu peux aussi installer un compilateur sur ton ordinateur.");
        setStatus("Service injoignable.");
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
