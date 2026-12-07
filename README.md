# Tree test — MédiaCité

Test d'arborescence (*tree testing*) pour la nouvelle architecture de l'information du site MédiaCité (TP2 UI/UX : architecture de l'information et A/B test).

Le participant lit 8 situations et cherche, dans un menu en texte, la page où il trouverait l'information. Le site enregistre pour chaque tâche :

- succès ou échec, et si le succès est **direct** (sans retour en arrière)
- le **premier clic**, les rubriques ouvertes, la réponse finale
- le temps, le nombre de clics, les retours en arrière, les mauvaises rubriques, les changements de réponse
- un **niveau** (Facile, Hésitation, Difficile, Échec, Abandon) et un **score de difficulté** de 0 à 100

L'onglet **Résultats** calcule les taux de succès, la difficulté par tâche et par participant, et exporte tout vers Excel.

Le site est 100 % statique (HTML + JavaScript, sans dépendance). Les résultats sont stockés **gratuitement dans un Google Sheet** grâce à Google Apps Script. Sans configuration, il fonctionne quand même : les résultats restent alors dans le navigateur.

```
mediacite-tree-test/
├── index.html                  le test + l'onglet Résultats
├── config.js                   l'URL de votre Google Apps Script
├── google-apps-script/Code.gs  le petit « serveur » gratuit (Google Sheets)
├── .nojekyll                   pour GitHub Pages
└── README.md
```

---

## 1. Créer la base de données gratuite (Google Sheets) — 5 minutes

1. Allez sur [sheets.new](https://sheets.new) avec votre compte Google. Nommez le fichier, par ex. *Tree test MédiaCité*.
2. Menu **Extensions → Apps Script**.
3. Supprimez le code présent, collez tout le contenu de `google-apps-script/Code.gs`.
4. Ligne `const READ_KEY = "change-moi";` : remplacez `change-moi` par un mot de passe à vous (il sert à **lire** les résultats).
5. Cliquez sur **Enregistrer** (icône disquette).
6. **Déployer → Nouveau déploiement** → roue dentée → **Application Web** :
   - Description : `tree test`
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
7. Cliquez sur **Déployer**, puis **Autoriser l'accès** et choisissez votre compte.
   Google affiche « Google n'a pas validé cette application » : cliquez sur **Paramètres avancés → Accéder à … (non sécurisé)**. C'est normal, c'est votre propre script.
8. Copiez l'**URL de l'application Web** (elle finit par `/exec`).
9. Ouvrez `config.js` et collez-la :

```js
window.TREETEST_CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/XXXXXXXX/exec"
};
```

Test rapide : ouvrez l'URL `/exec` dans le navigateur. Vous devez voir `{"ok":true,"service":"tree-test MédiaCité"}`.

> Si vous modifiez `Code.gs` plus tard : **Déployer → Gérer les déploiements → crayon → Version : Nouvelle version → Déployer**. L'URL reste la même.

---

## 2. Mettre le site en ligne gratuitement

### Option A — GitHub Pages

```bash
git init
git add .
git commit -m "Tree test MédiaCité"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/mediacite-tree-test.git
git push -u origin main
```

Sur GitHub : **Settings → Pages → Source : Deploy from a branch → Branch : `main` / `(root)` → Save**.
Après une minute, le site est en ligne à `https://VOTRE-COMPTE.github.io/mediacite-tree-test/`.

### Option B — Netlify (sans Git)

Allez sur [app.netlify.com/drop](https://app.netlify.com/drop) et glissez-déposez le dossier. Vous obtenez une adresse publique tout de suite.

### Option C — Vercel

Importez le dépôt GitHub sur [vercel.com/new](https://vercel.com/new), sans aucun réglage (site statique).

---

## 3. Faire passer le test

- Envoyez le lien du site aux participants (au moins 5 personnes **extérieures au groupe**).
- Chacun entre un prénom ou un code (P1, P2…), fait les 8 tâches dans un ordre aléatoire, et voit « ✓ Résultats envoyés » à la fin.
- Chaque réponse arrive dans l'onglet **Réponses** du Google Sheet (une ligne par tâche).
- Si la connexion échoue, les résultats sont gardés dans le navigateur et renvoyés automatiquement à la prochaine ouverture du site.

Pour un test en présentiel sur votre ordinateur, cliquez sur « Nouveau participant » entre deux personnes.

## 4. Voir les résultats

Ouvrez le site, onglet **Résultats** (ou `…/index.html#resultats`), entrez votre `READ_KEY` et cliquez sur **Charger depuis Google Sheets**. Vous obtenez :

- taux de succès, de succès directs et difficulté moyenne
- « Où les participants ont le plus galéré » : les 3 tâches les plus difficiles
- un tableau par tâche (succès, niveau de difficulté, clics, temps, premiers clics)
- un tableau par participant
- des boutons pour copier les données vers Excel ou le rapport

Vous pouvez aussi travailler directement dans le Google Sheet (filtres, tableaux croisés dynamiques, graphiques).

---

## Modifier les tâches ou l'arborescence

Dans `index.html`, en haut du script :

- `TREE` : les rubriques et leurs pages
- `TASKS` : chaque tâche (`t` = texte lu par le participant, `a` = bonne réponse `[rubrique, page]`)

## Comment le niveau de difficulté est calculé

| Niveau | Règle |
|---|---|
| Facile | bonne page, aucune autre rubrique ouverte, moins de 20 s |
| Hésitation | bonne page, mais un retour en arrière, plus de 20 s ou plusieurs changements de réponse |
| Difficile | bonne page après 2 mauvaises rubriques ou plus, 3 retours ou plus, ou plus de 45 s |
| Échec | mauvaise page |
| Abandon | « Je ne sais pas » |

Score (0–100) = 20 × mauvaises rubriques + 8 × retours + 0,8 × secondes au-delà de 10 s + 8 × changements de réponse supplémentaires (maximum 90 en cas de succès, 100 en cas d'échec). Les seuils sont réglables dans les fonctions `level()` et `score()`.

## Confidentialité

- Le Google Sheet reste privé : seul son propriétaire peut l'ouvrir.
- Tout le monde peut **envoyer** des réponses ; seules les personnes qui connaissent `READ_KEY` peuvent les **lire** depuis le site.
- Ne demandez pas de données personnelles : un prénom ou un code suffit.
