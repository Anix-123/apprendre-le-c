(function () {
  "use strict";

  var API = "https://emkc.org/api/v2/piston/execute";
  var cVersion = "10.2.0";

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

  fetch("https://emkc.org/api/v2/piston/runtimes")
    .then(function (r) { return r.json(); })
    .then(function (list) {
      var c = list.filter(function (x) { return x.language === "c"; }).pop();
      if (c) { cVersion = c.version; }
    })
    .catch(function () {});

  function run() {
    var code = codeEl.value;

    outEl.classList.remove("error");
    outEl.textContent = "";

    if (!code.trim()) {
      outEl.textContent = "Écris du code d'abord.";
      return;
    }

    runBtn.disabled = true;
    setStatus("Compilation en cours…");

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: "c",
        version: cVersion,
        files: [{ name: "main.c", content: code }],
        stdin: stdinEl.value,
        compile_timeout: 10000,
        run_timeout: 5000
      })
    })
      .then(function (res) {
        if (!res.ok) { throw new Error("HTTP " + res.status); }
        return res.json();
      })
      .then(function (data) {
        var compileErr = data.compile && data.compile.stderr ? data.compile.stderr : "";

        if (compileErr) {
          outEl.textContent = compileErr;
          outEl.classList.add("error");
          setStatus("Erreur de compilation.");
          return;
        }

        var r = data.run || {};
        var text = (r.stdout || "") + (r.stderr || "");

        if (!text) { text = "(Le programme n'a rien affiché.)"; }
        outEl.textContent = text;

        if (r.signal) {
          setStatus("Le programme a été arrêté (trop long).");
        } else if (r.code) {
          setStatus("Le programme a échoué. Code de sortie : " + r.code + ".");
        } else {
          setStatus("Programme terminé.");
        }
      })
      .catch(function () {
        outEl.textContent = "Impossible de joindre le compilateur en ligne.\nVérifie ta connexion Internet, puis réessaie.\nTu peux aussi installer un compilateur sur ton ordinateur.";
        outEl.classList.add("error");
        setStatus("Service injoignable.");
      })
      .then(function () {
        runBtn.disabled = false;
      });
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
