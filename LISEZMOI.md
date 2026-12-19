# Site du salon de thé Mirana

## Ce que contient le dossier

| Fichier | Rôle |
|---|---|
| `index.html`, `style.css`, `app.js` | Le site public : carte, nouveautés, à propos, avis, commande |
| `admin.html`, `admin.js` | L'espace gérant : voir les commandes, publier des nouveautés, supprimer des avis |
| `config.js` | **Le fichier à modifier** : infos du salon, carte avec les prix, connexion Firebase |
| `images/` | Le logo de Mirana (`logo.png`, `mark.png`) et l'icône de l'onglet (`favicon.png`) |
| `db.js`, `util.js` | Fonctionnement interne (pas besoin d'y toucher) |
| `firestore.rules` | Règles de sécurité à coller dans Firebase |

## 1. Voir le site chez vous

Double-cliquez sur `index.html`. Le site s'ouvre en **mode démo** : les avis, nouveautés et commandes restent dans votre navigateur et ne sont envoyés à personne. Un bandeau jaune le rappelle. Il disparaît dès que Firebase est connecté (étape 3).

## 2. Mettre vos informations et modifier la carte

Ouvrez `config.js` avec un éditeur de texte (Bloc-notes, VS Code…).

- **Salon** : le numéro de téléphone (`020 78 491 81`, pris sur la carte), l'adresse (ajoutez la rue ou le quartier), les horaires (laissez `[]` pour ne rien afficher) et le texte « À propos ».
- **Carte** : toute la carte est dans `window.MENU`, une ligne par produit : `["Nom", prix, "description"]`.
  - Changer un prix : modifiez le nombre (`15000`).
  - Ajouter un produit : copiez une ligne dans la bonne section.
  - Produit en tasse ou en carafe : `{ Tasse: 2000, Carafe: 2500 }` à la place du prix.
  - Produit épuisé : ajoutez `{ available: false }` en dernier. À commander la veille : `{ advance: true }`.
- **Prix à vérifier** : sur la photo du menu, quelques chiffres étaient cachés par un reflet. Ces lignes sont marquées `À VÉRIFIER` dans `config.js`. Comparez avec la carte du salon avant de publier.

## 3. Partager les avis, les nouveautés et les commandes (Firebase, gratuit)

Sans cette étape, un client qui commande sur le site **n'envoie rien au salon**. Le plan gratuit de Firebase (« Spark ») suffit largement pour un salon.

1. Allez sur <https://console.firebase.google.com>, connectez-vous avec un compte Google, puis **Ajouter un projet**. Vous pouvez désactiver Google Analytics.
2. Dans le projet : roue dentée → **Paramètres du projet** → **Vos applications** → icône web `</>`. Donnez un nom, puis copiez `apiKey`, `authDomain`, `projectId` et `appId` dans `window.FIREBASE_CONFIG` de `config.js`.
3. Menu **Build → Firestore Database** → **Créer une base de données** → mode production → choisissez la région la plus proche.
4. Menu **Build → Authentication** → **Commencer** → activez **E-mail/Mot de passe**. Onglet **Users** → **Ajouter un utilisateur** : l'e-mail et le mot de passe du gérant. Ce sont les identifiants de `admin.html`.
5. Authentication → **Settings** → **Domaines autorisés** → ajoutez `tonpseudo.github.io` (votre adresse GitHub Pages, sans `https://`). Sans cela, la connexion à l'espace gérant échoue une fois le site en ligne.
6. **Firestore Database → Règles** : collez le contenu de `firestore.rules` après avoir remplacé `gerant@exemple.com` par l'e-mail créé à l'étape 4, puis **Publier**.

La clé `apiKey` n'est pas un secret : ce sont les règles de l'étape 6 qui protègent les données. Ne sautez pas cette étape.

## 4. Mettre en ligne sur GitHub Pages

1. Sur <https://github.com>, créez un dépôt public (par exemple `mirana`).
2. **Add file → Upload files** : envoyez tous les fichiers du dossier (et `images/` si vous en avez).
3. **Settings → Pages** → Branch `main`, dossier `/ (root)` → **Save**.
4. Après 1 à 2 minutes, le site est à `https://tonpseudo.github.io/mirana/`. L'espace gérant est à `.../admin.html`.

## 5. Au quotidien

- **Commandes** : ouvrez `admin.html` et connectez-vous. Les nouvelles commandes sont encadrées en rouge ; changez leur statut (confirmée, prête, livrée…) au fur et à mesure.
- **Nouveautés** : onglet *Nouveautés* → titre et texte → **Publier**. C'est en ligne tout de suite.
- **Avis** : les avis des clients sont publiés immédiatement. Onglet *Avis* pour supprimer un avis inapproprié.

## À savoir

- **Pas de notification** : le site n'envoie ni e-mail ni SMS au salon. Gardez `admin.html` ouvert sur un téléphone ou un ordinateur pendant les heures d'ouverture (la liste se rafraîchit toute seule toutes les 30 secondes).
- **Pas de paiement en ligne** : on commande, le salon rappelle pour confirmer, on règle au retrait ou à la livraison.
- **Spam** : le site limite les envois répétés et cache un champ piège aux robots, mais n'importe qui peut écrire un avis. Supprimez ceux qui ne conviennent pas.
- **Tester en local avec Firebase** : si une fonction ne marche pas en ouvrant le fichier directement, lancez `python -m http.server` dans le dossier et ouvrez <http://localhost:8000>.
