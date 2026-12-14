<script setup>
// Pictogramme d'un mouvement : cube isométrique, couche concernée en couleur, flèche du sens.
import { computed } from "vue";

const props = defineProps({
  face: { type: String, required: true },
  quarts: { type: Number, default: 1 },
  taille: { type: Number, default: 36 },
});

// Projection isométrique d'un point (x de gauche à droite, y de bas en haut, z du fond vers l'avant, de 0 à 3).
const C = Math.cos(Math.PI / 6);
const projeter = ([x, y, z]) => [(x - z) * C, (x + z) * 0.5 - y];

// Cases visibles : face avant (F), droite (R) et dessus (U). i = colonne, j = rangée.
const CASES = [];
for (let j = 0; j < 3; j++)
  for (let i = 0; i < 3; i++) {
    CASES.push({ face: "F", i, j, coins: [[i, 3 - j, 3], [i + 1, 3 - j, 3], [i + 1, 2 - j, 3], [i, 2 - j, 3]] });
    // Face droite : i compte depuis l'avant.
    CASES.push({ face: "R", i, j, coins: [[3, 3 - j, 3 - i], [3, 3 - j, 2 - i], [3, 2 - j, 2 - i], [3, 2 - j, 3 - i]] });
    // Dessus : i depuis la gauche, j depuis le fond.
    CASES.push({ face: "U", i, j, coins: [[i, 3, j], [i + 1, 3, j], [i + 1, 3, j + 1], [i, 3, j + 1]] });
  }

const DANS_COUCHE = {
  R: (k) => k.face === "R" || (k.face !== "R" && k.i === 2),
  L: (k) => k.face !== "R" && k.i === 0,
  U: (k) => k.face === "U" || k.j === 0,
  D: (k) => k.face !== "U" && k.j === 2,
  F: (k) => k.face === "F" || (k.face === "U" && k.j === 2) || (k.face === "R" && k.i === 0),
  B: (k) => (k.face === "U" && k.j === 0) || (k.face === "R" && k.i === 2),
};

const resserrer = (points, facteur) => {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  return points.map(([x, y]) => [cx + (x - cx) * facteur, cy + (y - cy) * facteur]);
};

const polygones = computed(() =>
  CASES.map((k) => ({
    points: resserrer(k.coins.map(projeter), 0.8)
      .map((p) => p.map((v) => v.toFixed(3)).join(","))
      .join(" "),
    couche: DANS_COUCHE[props.face](k),
  })),
);

// Flèches du sens horaire, sur une face visible de la couche ; elles s'inversent pour le prime.
function arcAvant() {
  const points = [];
  for (let a = 140; a >= -130; a -= 15) {
    const r = (a * Math.PI) / 180;
    points.push([1.5 + 0.95 * Math.cos(r), 1.5 + 0.95 * Math.sin(r), 3]);
  }
  return points;
}
const FLECHES = {
  R: [[2.5, 0.35, 3], [2.5, 2.65, 3]],
  L: [[0.5, 2.65, 3], [0.5, 0.35, 3]],
  U: [[2.65, 2.5, 3], [0.35, 2.5, 3]],
  D: [[0.35, 0.5, 3], [2.65, 0.5, 3]],
  F: arcAvant(),
  B: [[2.65, 3, 0.5], [0.35, 3, 0.5]],
};

const LONGUEUR_TETE = 0.7;

const fleche = computed(() => {
  let points = FLECHES[props.face].map(projeter);
  if (props.quarts === -1) points = [...points].reverse();
  const pointe = points.at(-1);

  // Base de la tête : le point du tracé situé à LONGUEUR_TETE de la pointe, en remontant le chemin.
  const trait = [...points];
  let reste = LONGUEUR_TETE;
  let base = pointe;
  while (trait.length > 1) {
    const [a, b] = [trait.at(-2), trait.at(-1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l >= reste) {
      base = [b[0] + ((a[0] - b[0]) * reste) / l, b[1] + ((a[1] - b[1]) * reste) / l];
      trait.pop();
      break;
    }
    reste -= l;
    trait.pop();
  }

  // La tête suit la corde base → pointe : juste aussi sur la flèche courbe.
  const l = Math.hypot(pointe[0] - base[0], pointe[1] - base[1]);
  const [dx, dy] = [(pointe[0] - base[0]) / l, (pointe[1] - base[1]) / l];
  const tete = [
    [pointe[0] + dx * 0.08, pointe[1] + dy * 0.08],
    [base[0] - dy * 0.46, base[1] + dx * 0.46],
    [base[0] + dy * 0.46, base[1] - dx * 0.46],
  ];
  trait.push([base[0] + dx * 0.12, base[1] + dy * 0.12]);
  const f = (p) => p.map((v) => v.toFixed(3)).join(",");
  return { trait: trait.map(f).join(" "), tete: tete.map(f).join(" ") };
});

const silhouette = [
  [0, 3, 0],
  [3, 3, 0],
  [3, 0, 0],
  [3, 0, 3],
  [0, 0, 3],
  [0, 3, 3],
]
  .map(projeter)
  .map((p) => p.map((v) => v.toFixed(3)).join(","))
  .join(" ");
</script>

<template>
  <svg
    viewBox="-2.95 -3.3 5.9 6.6"
    :width="taille"
    :height="(taille * 6.6) / 5.9"
    aria-hidden="true"
    class="shrink-0 overflow-visible"
  >
    <polygon :points="silhouette" fill="var(--picto-corps)" stroke="var(--picto-corps)" stroke-width="0.25" stroke-linejoin="round" />
    <polygon
      v-for="(p, n) in polygones"
      :key="n"
      :points="p.points"
      :fill="p.couche ? 'var(--picto-couche)' : 'var(--picto-fond)'"
    />
    <g stroke-linejoin="round" stroke-linecap="round">
      <!-- Contour clair d'abord (trait et tête), puis la flèche par-dessus. -->
      <polyline :points="fleche.trait" fill="none" stroke="var(--picto-contour)" stroke-width="0.62" />
      <polygon :points="fleche.tete" fill="var(--picto-contour)" stroke="var(--picto-contour)" stroke-width="0.3" />
      <polyline :points="fleche.trait" fill="none" stroke="var(--picto-fleche)" stroke-width="0.32" />
      <polygon :points="fleche.tete" fill="var(--picto-fleche)" />
    </g>
    <g v-if="quarts === 2">
      <circle cx="-2.05" cy="-2.35" r="0.85" fill="var(--picto-fleche)" stroke="var(--picto-contour)" stroke-width="0.16" />
      <text
        x="-2.05"
        y="-2.35"
        text-anchor="middle"
        dominant-baseline="central"
        font-size="1.15"
        font-weight="700"
        fill="var(--picto-contour)"
      >
        2
      </text>
    </g>
  </svg>
</template>
