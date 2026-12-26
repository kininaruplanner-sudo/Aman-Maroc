# Aman Maroc

Aman Maroc est un projet GitHub destiné à prendre en charge le développement et l'organisation des fonctionnalités liées à Aman au Maroc.

## Prérequis

Les prérequis dépendront des technologies utilisées dans les prochaines étapes du projet.

## Installation

Consultez les instructions spécifiques au module que vous souhaitez utiliser dès qu'elles seront ajoutées au dépôt.

## Contribution

Les contributions sont les bienvenues :

1. Créez une branche à partir de `main`.
2. Effectuez vos modifications.
3. Ouvrez une pull request avec une description claire.

## Licence

La licence du projet n'a pas encore été définie.

## Lancer le site

Aucune installation ni compilation. Ouvrez `index.html`, ou lancez un serveur local depuis la racine du projet :

```bash
python3 -m http.server 8000
```

Puis ouvrez http://localhost:8000.

## Exécuter les tests

Avec Node.js 18 ou plus récent :

```bash
node --test
```

## Publier sur GitHub Pages

1. Créez une branche, sans toucher à `main` :

```bash
git checkout -b corrections-detecteur
git add index.html README.md assets css js tests
git commit -m "fix: détection livraison, codes et investissements"
git push -u origin corrections-detecteur
```

2. Ouvrez une « pull request » sur GitHub, relisez les changements, puis fusionnez-la.
3. Dans **Settings > Pages**, choisissez **Deploy from a branch**, `main`, `/ (root)`.

Conservez la structure des dossiers : la page charge `css/`, `js/` et `assets/`.

## Confidentialité et limites

L’analyse se fait dans le navigateur : les messages ne sont ni envoyés ni enregistrés. Les polices sont chargées depuis Google Fonts. Les résultats sont indicatifs et les règles peuvent se tromper.
