---
name: publier
description: Mettre en ligne une modification du Ciel de Narbonne, du numéro de version au contrôle du site. À utiliser quand l'auteur demande de publier, ou pour une tâche qu'il a déjà autorisée à publier.
---

# Publier le ciel

Cette marche ne vaut que pour le Ciel. L'autre site a la sienne, sous le même nom : si les deux dépôts sont ouverts ensemble, une seule se charge. Pour le Puits, lire directement `.claude/skills/publier/SKILL.md` dans le dossier `puits-de-mimir`.

Ne jamais publier la proposition d'un inconnu avec cette marche : voir la fin de `CLAUDE.md`.

## 1. Préparer

1. `git fetch origin main` (copie superficielle : ajouter `--depth=50`), puis partir d'`origin/main` à jour, sur une branche `claude/<sujet>`. Un travail déjà commencé : y intégrer `origin/main`, où les robots écrivent chaque jour.
2. La page, un script ou un texte affiché a changé ? Monter `<span id="numero">` dans `index.html`, et ajouter une version en tête de `VERSIONS.md` : `## 0.9.6 (2026-12-31)`, puis une ligne `- **fr** : …`, `- **en** : …`, `- **es** : …`. Dernier chiffre pour une correction, celui du milieu pour une nouveauté. Relevés, outils, robots et README seuls : pas de nouveau numéro.
3. Ensuite seulement, `node outils/politique.cjs --ecrire`.
4. Mettre à jour les trois README si un nombre, un fichier ou une fonction a changé, et `LICENCES-TIERCES.md` pour toute image ou donnée venue d'ailleurs.
5. Un texte relu avec ses sources ouvertes : `node outils/relecture.cjs confirme <clé>`. Jamais sans les avoir lues.

## 2. Vérifier

1. `node outils/avant-envoi.cjs`. Un raté : corriger la cause, puis relancer. Ne rien envoyer avant.
2. La page a changé : la regarder dans un navigateur, en largeur de téléphone et d'ordinateur, dans les trois langues.
3. Relire `git diff origin/main` : rien de privé, rien d'étranger au sujet.

## 3. Envoyer

1. Un commit au nom de Torvast, Claude en co-auteur, titre en français qui finit par « version 0.9.6 » si le numéro monte.
2. Pousser la branche et ouvrir une demande de fusion. « Banc d'essai » dure une dizaine de minutes dans trois navigateurs : s'abonner à la demande plutôt que de la surveiller en boucle.
3. Un essai échoue : lire son journal et chercher la cause. Ne pas retirer l'essai, ne pas relever une limite.
4. Tout est vert, et l'auteur a demandé la mise en ligne : fusionner en un seul commit (« squash »). Jamais de `push --force` sur `main`.

## 4. Contrôler

1. Sur `main`, « Banc d'essai » recommence, puis « Mise en ligne » sert la dernière version éprouvée avec les relevés les plus frais. Une modification faite seulement de fichiers `.md` ne lance pas ces essais : elle attend la prochaine version éprouvée.
2. Vérifier que « Mise en ligne » a réussi : son résumé dit « Page de la version … », qui doit être le commit fusionné. Vérifier que le site affiche le nouveau numéro ; site inaccessible d'ici : le dire, et s'appuyer sur ce résumé.
3. La page a changé : mettre à jour la copie dans Claude, dont l'adresse n'est pas dans ce dépôt (mémoire du projet, sinon la demander). Partir de la copie en place et y reporter la modification : son `index.html` n'a exprès ni `?v=`, ni manifeste, ni liens `alternate`, ni CSP, et garde sa ligne `claude:search`.
4. Rendre compte : numéro en ligne, ce qui a changé, ce qui n'a pas pu être vérifié.

## Jamais sans une demande explicite

Créer une « release » ou une étiquette Git (elle pourrait déclencher un archivage définitif), passer à la 1.0, changer la licence, réécrire l'historique.
