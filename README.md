# Mémo Rubik's Cube

Mémo de la méthode débutant (couche par couche) pour résoudre le Rubik's Cube : quatre étapes, les cas à
reconnaître et leurs algorithmes. Chaque cas est un cube 3D qui rejoue son algorithme coup par coup et se tourne à
la souris, au doigt ou au clavier.

## Développement

```sh
npm install
npm run dev     # serveur de développement
npm run build   # vérifie les algorithmes, puis construit dans dist/
npm run verifier # vérifie seulement les algorithmes
```

## Organisation

- `src/lib/cube.js` : modèle du cube (26 cubies, mouvements, lecture de la notation), sans dépendance.
- `src/lib/etapes.js` : le contenu du mémo, étapes, cas et algorithmes en notation standard.
- `scripts/verifier-algos.js` : rejoue chaque cas sur le cube simulé et contrôle que l'algorithme atteint
  l'objectif de l'étape sans défaire les précédentes, et que le schéma correspond au titre du cas. Le build
  s'arrête au moindre écart.
- `src/components/` : cube en CSS 3D, pictogrammes des mouvements, lecteur de cas.

Le schéma de départ d'un cas n'est pas dessiné à la main : c'est l'algorithme inverse appliqué à un cube résolu.
Il montre donc exactement la situation que l'algorithme règle.

## Licence

GPL-3.0
