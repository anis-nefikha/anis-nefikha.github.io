# Portfolio — Anis Nefikha

Site portfolio personnel : une page d'accueil et une page par projet. Étudiant en BUT
Science des Données (IUT de Lille), à la recherche d'un stage d'un mois en data, de juillet à août.

## Stack

- HTML5, CSS natif, JavaScript vanilla, aucun framework ni build
- Contenu écrit dans le HTML ; le JavaScript n'ajoute que des interactions
  (registre des contrôles du hero, filtre des études de cas, démonstrateur WHERE / ON,
  apparitions au défilement). Sans JavaScript, tout reste lisible.
- Polices Geist et Geist Mono (Google Fonts). Thème clair et sombre automatiques.

## Arborescence

```
├── index.html                         accueil : hero, études de cas, compétences, parcours, contact
├── projets/
│   ├── dashboard-adidas.html          reporting Excel (projet personnel)
│   ├── sql-cineflux.html              SAÉ 1.01, requêtes SQL
│   └── enquete-reseaux-sociaux.html   SAÉ 1.06, enquête statistique
├── centres-interet/                   JJB et voyages (e-commerce.html redirige vers l'accueil)
├── css/site.css                       tout le style, tokens en tête de fichier
├── js/site.js                         interactions
└── assets/                            images, captures, CV en PDF
```

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```
python3 -m http.server 8000
```

## Mise en ligne (GitHub Pages)

Le site est publié depuis la branche `main` de ce dépôt (`anis-nefikha.github.io`) :
chaque push met en ligne https://anis-nefikha.github.io en une à deux minutes.

## Modifier le contenu

- Les pages sont du HTML statique : on peut modifier directement `index.html`,
  `projets/*.html` et `centres-interet/*.html`.
- Captures des projets dans `assets/images/projets/`, photos des centres d'intérêt dans
  `assets/images/passions/` (recadrées et sans métadonnées), toujours avec un `alt` descriptif.
- Remplacer le CV : déposer le PDF dans `assets/cv/` sous le même nom.
- Aperçu de partage (LinkedIn, messageries) : `assets/images/apercu-partage.jpg`, 1200 × 630.

## Design

Direction « éditorial sombre » en noir et bleu, reprise de la bannière LinkedIn (bleu marine
`#1F3A5F`), avec l'orange `#FF5A36` en accent. Toutes les valeurs (couleurs, polices, espacements,
durées) sont dans `css/01-tokens.css`. Polices chargées depuis Google Fonts : Space Grotesk 600
(titres), Inter 400/500/600 (texte), JetBrains Mono 400 (étiquettes).

Animation : les blocs marqués `data-reveal` apparaissent au défilement (fondu et glissement
vers le haut, avec un léger décalage entre ceux qui arrivent ensemble). Rien n'est masqué si
l'utilisateur préfère réduire les animations ou si `js/main.js` ne se charge pas.
