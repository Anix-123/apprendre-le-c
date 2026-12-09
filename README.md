# Apprendre le C — l'essentiel

Un cours de C court et pratique, pour les débutants. Douze chapitres. Des exemples et des exercices. Rien de plus.

**Site :** https://anix-123.github.io/apprendre-le-c/

**Installer un compilateur :** https://anix-123.github.io/apprendre-le-c/installer.html

**Corrigés :** https://anix-123.github.io/apprendre-le-c/corriges.html

## Pour qui ?

Pour les jeunes qui veulent apprendre la programmation avec un vrai langage. Aucun niveau demandé. Un ordinateur et un compilateur suffisent.

## Contenu

1. Premier programme : compiler et lancer
2. Variables et types : `int`, `double`, `char`, `printf`, `scanf`
3. Calculs et opérateurs : division entière, `%`, comparaisons
4. Conditions : `if`, `else`, `switch`
5. Boucles : `for`, `while`, `do while`
6. Fonctions : paramètres, `return`, prototypes
7. Tableaux : indices, parcours, limites
8. Chaînes de caractères : `strlen`, `strcpy`, `strcmp`, `fgets`
9. Pointeurs : `&`, `*`, passage par adresse
10. Structures : `typedef struct`, tableaux de structures
11. Fichiers : `fopen`, `fprintf`, `fgets`, `fclose`
12. Projets et erreurs courantes

Chaque chapitre a un exemple de code, une liste « À retenir » et un exercice. Chaque exercice a un lien vers son corrigé.

## Pages

- `index.html` : les 12 chapitres
- `installer.html` : installer un compilateur (Windows, macOS, Linux)
- `corriges.html` : les 12 corrigés, avec le code complet

## Utiliser le site

Le site est statique. Il n'a besoin d'aucun outil de construction.

```bash
python -m http.server 8000
```

Puis ouvre `http://localhost:8000`.

## Structure

```
index.html     les 12 chapitres
installer.html installer un compilateur
corriges.html  les corrigés des exercices
style.css      le style
script.js      la navigation et la progression de lecture
```

La progression est gardée dans le navigateur (`localStorage`).

## Compiler les exemples

Installe GCC, puis :

```bash
gcc main.c -o main
./main
```

## Licence

GPL-3.0. Voir `LICENSE`.
