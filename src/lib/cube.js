// Moteur du cube 3×3, sans dépendance : il sert au site et au script de vérification.
//
// Repère : x vers la droite (R), y vers le haut (U), z vers l'avant (F).
// Chaque cubie garde sa position d'origine (`maison`), sa position actuelle (`pos`)
// et son orientation (`rot`, matrice 3×3 en lignes).

/** Couleur de chaque face, cube tenu blanc en bas et vert devant. */
export const COULEURS = { U: "jaune", D: "blanc", F: "vert", R: "orange", B: "bleu", L: "rouge" };

/** Axe (0 = x, 1 = y, 2 = z), couche concernée et sens d'un quart de tour horaire vu de la face. */
export const FACES = {
  R: { axe: 0, couche: 1, sens: -1 },
  L: { axe: 0, couche: -1, sens: 1 },
  U: { axe: 1, couche: 1, sens: -1 },
  D: { axe: 1, couche: -1, sens: 1 },
  F: { axe: 2, couche: 1, sens: -1 },
  B: { axe: 2, couche: -1, sens: 1 },
};

const NORMALES = {
  R: [1, 0, 0],
  L: [-1, 0, 0],
  U: [0, 1, 0],
  D: [0, -1, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
};

const IDENTITE = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const multiplier = (a, b) =>
  a.map((ligne) => [0, 1, 2].map((j) => ligne[0] * b[0][j] + ligne[1] * b[1][j] + ligne[2] * b[2][j]));

const appliquerMatrice = (m, v) => m.map((ligne) => ligne[0] * v[0] + ligne[1] * v[1] + ligne[2] * v[2]);

function rotation(axe, quarts) {
  const c = Math.round(Math.cos((quarts * Math.PI) / 2));
  const s = Math.round(Math.sin((quarts * Math.PI) / 2));
  if (axe === 0) return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (axe === 1) return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}

/** Les 26 cubies visibles d'un cube résolu. */
export function cubeResolu() {
  const cubies = [];
  for (const y of [1, 0, -1])
    for (const z of [-1, 0, 1])
      for (const x of [-1, 0, 1]) {
        if (x === 0 && y === 0 && z === 0) continue;
        cubies.push({ id: cubies.length, maison: [x, y, z], pos: [x, y, z], rot: IDENTITE });
      }
  return cubies;
}

/** Faces extérieures d'un cubie dans son état d'origine (ex. ["U", "F", "R"]). */
export function facesDe(maison) {
  return Object.keys(NORMALES).filter((f) => {
    const n = NORMALES[f];
    return n.some((v, i) => v !== 0 && v === maison[i]);
  });
}

const texteMouvement = (face, quarts) => face + (quarts === 2 ? "2" : quarts === -1 ? "'" : "");

/**
 * Lit un algorithme en notation standard.
 * Accepte les groupes répétés : « (R U R' U') x3 ».
 * Renvoie des groupes, pour l'affichage, et la liste à plat, pour l'animation.
 */
export function lireAlgo(algo) {
  const groupes = [];
  // « · » sépare deux groupes à l'affichage (ex. deux algorithmes enchaînés).
  const motif = /\(([^)]*)\)\s*[x×]\s*(\d+)|([RLUDFB])(2'?|'|’)?|·/g;
  let courant = null;
  for (const m of algo.matchAll(motif)) {
    if (m[0] === "·") {
      courant = null;
    } else if (m[1] !== undefined) {
      courant = null;
      groupes.push({ mouvements: lireAlgo(m[1]).plat, fois: Number(m[2]) });
    } else {
      const suffixe = m[4] ?? "";
      const quarts = suffixe.startsWith("2") ? 2 : suffixe ? -1 : 1;
      if (!courant) {
        courant = { mouvements: [], fois: 1 };
        groupes.push(courant);
      }
      courant.mouvements.push({ face: m[3], quarts, texte: texteMouvement(m[3], quarts) });
    }
  }
  const plat = groupes.flatMap((g) => Array.from({ length: g.fois }, () => g.mouvements).flat());
  return { groupes, plat };
}

export const inverserMouvement = (m) => {
  const quarts = m.quarts === 2 ? 2 : -m.quarts;
  return { face: m.face, quarts, texte: texteMouvement(m.face, quarts) };
};

export const inverserAlgo = (plat) => [...plat].reverse().map(inverserMouvement);

/** Le cubie fait-il partie de la couche que tourne ce mouvement ? */
export const dansCouche = (cubie, mouvement) => {
  const { axe, couche } = FACES[mouvement.face];
  return cubie.pos[axe] === couche;
};

/** Applique un mouvement et renvoie un nouvel état (l'état d'entrée n'est pas modifié). */
export function appliquer(cubies, mouvement) {
  const { axe, sens } = FACES[mouvement.face];
  const r = rotation(axe, sens * mouvement.quarts);
  return cubies.map((c) =>
    dansCouche(c, mouvement) ? { ...c, pos: appliquerMatrice(r, c.pos), rot: multiplier(r, c.rot) } : c,
  );
}

export const appliquerTout = (cubies, mouvements) => mouvements.reduce(appliquer, cubies);

/** Prépare l'état de départ d'un cas : une suite d'algorithmes appliquée à un cube résolu. */
export function etatDepuis(...algos) {
  return algos.reduce((etat, algo) => appliquerTout(etat, lireAlgo(algo).plat), cubeResolu());
}

/** Inverse d'un algorithme écrit en notation standard, rendu en notation standard. */
export const algoInverse = (algo) =>
  inverserAlgo(lireAlgo(algo).plat)
    .map((m) => m.texte)
    .join(" ");

// ——— Lecture de l'état (vérifications) ———

const egal = (a, b) => a.every((v, i) => v === b[i]);

/** Le cubie est-il à sa place ? */
export const bienPlace = (c) => egal(c.pos, c.maison);

/** Le cubie est-il à sa place et dans le bon sens ? (les centres ne comptent que par leur place) */
export const resolu = (c) =>
  bienPlace(c) && (c.maison.filter((v) => v !== 0).length === 1 || egal(c.rot.flat(), IDENTITE.flat()));

/** Face vers laquelle pointe aujourd'hui l'autocollant `face` du cubie. */
export function faceActuelle(c, face) {
  const n = appliquerMatrice(c.rot, NORMALES[face]);
  return Object.keys(NORMALES).find((f) => egal(NORMALES[f], n));
}

/** Nom de position lisible (« UFR », « DF »…). */
export function nomPosition(p) {
  return [p[1] === 1 ? "U" : p[1] === -1 ? "D" : "", p[2] === 1 ? "F" : p[2] === -1 ? "B" : "", p[0] === 1 ? "R" : p[0] === -1 ? "L" : ""].join("");
}

export const trouver = (cubies, nom) => cubies.find((c) => nomPosition(c.maison) === nom);

// ——— Rendu CSS ———
// En CSS, l'axe y descend : on passe d'un repère à l'autre en inversant y (S = diag(1, -1, 1)).

/**
 * Transformation CSS d'un cubie : sa position puis son orientation.
 * La taille d'un cubie vient de la variable CSS --s, pour que le cube suive la mise en page.
 */
export function transformCubie(c) {
  const m = c.rot;
  // S·M·S : les termes qui croisent y changent de signe.
  const s = [
    [m[0][0], -m[0][1], m[0][2]],
    [-m[1][0], m[1][1], -m[1][2]],
    [m[2][0], -m[2][1], m[2][2]],
  ];
  const [x, y, z] = c.pos;
  // matrix3d se lit colonne par colonne.
  const valeurs = [s[0][0], s[1][0], s[2][0], 0, s[0][1], s[1][1], s[2][1], 0, s[0][2], s[1][2], s[2][2], 0, 0, 0, 0, 1];
  const t = (v) => `calc(var(--s) * ${v})`;
  return `translate3d(${t(x)}, ${t(-y)}, ${t(z)}) matrix3d(${valeurs.join(",")})`;
}

/** Rotation CSS d'une couche pendant l'animation d'un mouvement (angle en degrés, 0 au départ). */
export function rotationCouche(mouvement, avancement) {
  const { axe, sens } = FACES[mouvement.face];
  const angle = sens * mouvement.quarts * 90 * avancement;
  // Rotation d'angle θ autour de u dans le repère du cube = rotation de -θ autour de S·u en CSS.
  const u = [0, 0, 0];
  u[axe] = 1;
  return `rotate3d(${u[0]}, ${-u[1]}, ${u[2]}, ${-angle}deg)`;
}
