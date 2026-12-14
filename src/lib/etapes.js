// Contenu du mémo : étapes, cas et algorithmes.
// Chaque cas est contrôlé par scripts/verifier-algos.js (lancé avant chaque build).
//
// Cube tenu blanc en bas, vert devant, orange à droite, du début à la fin.
// Par défaut, l'état de départ d'un cas est l'algorithme inverse appliqué à un cube résolu :
// le schéma montre donc exactement la situation que l'algorithme règle.

import { algoInverse } from "./cube.js";

const estCentre = (m) => m.filter((v) => v !== 0).length === 1;
const estArete = (m) => m.filter((v) => v !== 0).length === 2;

/** Autocollants affichés en couleur à chaque étape ; les autres restent gris. */
export const MASQUES = {
  premiereCouronne: (m) => estCentre(m) || m[1] === -1,
  deuxiemeCouronne: (m) => estCentre(m) || m[1] <= 0,
  croixJaune: (m, face) => estCentre(m) || m[1] <= 0 || (estArete(m) && face === "U"),
  coins: (m, face) => estCentre(m) || m[1] <= 0 || !estArete(m) || face === "U",
  tout: () => true,
};

/** Vues de caméra (degrés). */
export const VUES = {
  normale: { x: -30, y: -45 },
  dessus: { x: -42, y: -45 },
  dessous: { x: 30, y: -45 },
};

// Algorithmes réutilisés
const ARETE_DROITE = "U R U' R' F R' F' R";
const PLACER_COINS = "L' U R U' L U R' U'";
const PLACER_ARETES = "F' U2 F U F' U F · B' U2 B U B' U B";
const ORIENTER_DEUX = "(R' D' R D) x2 · U · (R' D' R D) x4 · U'";
const ORIENTER_TROIS = "(R' D' R D) x2 · U · (R' D' R D) x2 · U · (R' D' R D) x2 · U2";

export const ETAPES = [
  {
    id: "etape-1",
    numero: 1,
    titre: "Première couronne",
    sousTitre: "Croix blanche et coins",
    objectif: { masque: "premiereCouronne", vue: "dessous" },
    parties: [
      {
        masque: "premiereCouronne",
        verif: "premiereCouronne",
        intro:
          "Faire d'abord la croix blanche à l'intuition : chaque arête blanche doit aussi toucher le centre de sa couleur. Ensuite, cube tenu blanc en bas, placer les quatre coins blancs un par un.",
        consignes: [
          "Amener le coin à placer en haut, juste au-dessus de sa case (devant à droite).",
          "Regarder où est tourné son blanc et faire l'algorithme du cas.",
          "Un coin est déjà en bas mais mal placé ou tourné : le tenir devant à droite et faire une fois R U R' U' pour le remonter.",
        ],
        cas: [
          { titre: "Blanc devant", algo: "U R U' R'", controle: { piece: "DFR", en: "UFR", autocollant: "D", vers: "F" } },
          { titre: "Blanc à droite", algo: "U' F' U F", controle: { piece: "DFR", en: "UFR", autocollant: "D", vers: "R" } },
          { titre: "Blanc dessus", algo: "(R U R' U') x3", controle: { piece: "DFR", en: "UFR", autocollant: "D", vers: "U" } },
        ],
      },
    ],
  },
  {
    id: "etape-2",
    numero: 2,
    titre: "Deuxième couronne",
    sousTitre: "Arêtes du milieu",
    objectif: { masque: "deuxiemeCouronne", vue: "normale" },
    parties: [
      {
        masque: "deuxiemeCouronne",
        verif: "deuxiemeCouronne",
        intro: "Chercher en haut une arête sans jaune, puis l'envoyer dans sa case de la couronne du milieu.",
        consignes: [
          "Tourner le dessus pour que la couleur de côté de l'arête touche le centre de même couleur.",
          "Selon le côté où elle est alignée, faire le cas 1 ou le cas 2 : l'arête descend dans la case de devant à droite.",
        ],
        cas: [
          {
            titre: "Alignée devant, elle part à droite",
            algo: ARETE_DROITE,
            controle: { piece: "FR", en: "UF", autocollant: "F", vers: "F" },
          },
          {
            titre: "Alignée à droite, elle part devant",
            algo: "U' F' U F U R U' R'",
            controle: { piece: "FR", en: "UR", autocollant: "R", vers: "R" },
          },
          {
            titre: "Arête retournée dans sa case",
            algo: `${ARETE_DROITE} · U2 · ${ARETE_DROITE}`,
            note: "Faire le cas 1 pour la sortir, tourner le dessus d'un demi-tour, puis refaire le cas 1.",
            controle: { piece: "FR", en: "FR", autocollant: "F", vers: "R" },
          },
        ],
      },
    ],
  },
  {
    id: "etape-3",
    numero: 3,
    titre: "Croix jaune",
    sousTitre: "Arêtes du dessus",
    objectif: { masque: "croixJaune", vue: "dessus" },
    parties: [
      {
        masque: "croixJaune",
        verif: "croixJaune",
        vue: "dessus",
        intro: "Toujours blanc en bas. Ne regarder que le jaune des arêtes du dessus, sans s'occuper des coins.",
        consignes: ["Tenir le cube pour que le dessus ressemble au schéma, puis faire l'algorithme."],
        cas: [
          { titre: "Le L, derrière et à gauche", algo: "R' U' F' U F R", controle: { jaunes: ["UB", "UL"] } },
          { titre: "La ligne, de gauche à droite", algo: "F R U R' U' F'", controle: { jaunes: ["UL", "UR"] } },
          {
            titre: "Le point seul",
            algo: "R' U' F' U F R · F R U R' U' F'",
            note: "Faire l'algorithme du L : la ligne apparaît, enchaîner avec celui de la ligne.",
            controle: { jaunes: [] },
          },
        ],
      },
    ],
  },
  {
    id: "etape-4",
    numero: 4,
    titre: "Troisième couronne",
    sousTitre: "Coins, arêtes, puis orientation",
    objectif: { masque: "tout", vue: "normale" },
    parties: [
      {
        lettre: "A",
        titre: "Placer les coins",
        masque: "coins",
        verif: "placerCoins",
        vue: "dessus",
        intro:
          "Un coin est bien placé quand ses trois couleurs sont celles des trois faces qui l'entourent, même s'il est tourné.",
        consignes: [
          "Tourner le dessus jusqu'à ce qu'un seul coin soit bien placé (ou les quatre).",
          "Tenir ce coin en haut, devant à droite, et faire l'algorithme : une fois si les trois autres doivent tourner dans le sens horaire (vu de dessus), deux fois sinon.",
          "Aucun tour du dessus ne donne un seul coin bien placé : faire l'algorithme une fois, puis reprendre au début.",
        ],
        cas: [
          {
            titre: "Les coins tournent dans le sens horaire",
            algo: PLACER_COINS,
            prepa: [algoInverse(ORIENTER_DEUX), algoInverse(PLACER_ARETES), algoInverse(PLACER_COINS)],
            controle: { cycle: ["UFL", "UBL", "UBR"] },
          },
          {
            titre: "Les coins tournent dans l'autre sens",
            algo: `(${PLACER_COINS}) x2`,
            prepa: [algoInverse(ORIENTER_DEUX), algoInverse(PLACER_ARETES), algoInverse(`${PLACER_COINS} ${PLACER_COINS}`)],
            controle: { cycle: ["UFL", "UBR", "UBL"] },
          },
        ],
      },
      {
        lettre: "B",
        titre: "Placer les arêtes",
        masque: "tout",
        verif: "placerAretes",
        vue: "dessus",
        intro: "Une arête est bien placée quand sa couleur de côté est celle du centre juste en dessous.",
        consignes: [
          "Ne plus tourner le dessus : les coins sont en place. Tenir le cube avec une arête bien placée devant.",
          "Faire l'algorithme : une fois si les trois autres doivent tourner dans le sens antihoraire (vu de dessus), deux fois sinon.",
          "Aucune arête bien placée : faire l'algorithme une fois, puis reprendre.",
          "Les coins se tournent au passage : c'est normal, l'étape suivante les remet.",
        ],
        cas: [
          {
            titre: "Les arêtes tournent dans le sens antihoraire",
            algo: PLACER_ARETES,
            prepa: [algoInverse(ORIENTER_DEUX), algoInverse(PLACER_ARETES)],
            controle: { cycle: ["UB", "UL", "UR"] },
          },
          {
            titre: "Les arêtes tournent dans l'autre sens",
            algo: `${PLACER_ARETES} · ${PLACER_ARETES}`,
            prepa: [algoInverse(ORIENTER_DEUX), algoInverse(`${PLACER_ARETES} ${PLACER_ARETES}`)],
            controle: { cycle: ["UB", "UR", "UL"] },
          },
        ],
      },
      {
        lettre: "C",
        titre: "Orienter les coins",
        masque: "tout",
        verif: "orienterCoins",
        intro: "Dernière étape : tourner chaque coin sur lui-même jusqu'à ce que son jaune soit en haut.",
        consignes: [
          "Amener un coin mal orienté en haut, devant à droite.",
          "Répéter R' D' R D jusqu'à ce que son jaune soit en haut : 2 fois s'il regarde à droite, 4 fois s'il regarde devant.",
          "Tourner seulement le dessus (U) pour amener le coin suivant devant à droite, jamais le cube entier.",
          "Le bas se mélange en cours de route : il se remet tout seul avec le dernier coin. Finir en tournant le dessus.",
        ],
        cas: [
          {
            titre: "Deux coins à tourner",
            algo: ORIENTER_DEUX,
            note: "Premier coin : jaune à droite, 2 fois. Second coin : jaune devant, 4 fois.",
            controle: { piece: "UFR", en: "UFR", autocollant: "U", vers: "R" },
          },
          {
            titre: "Trois coins à tourner",
            algo: ORIENTER_TROIS,
            note: "Jaune à droite pour chacun : 2 fois par coin, en tournant le dessus entre deux.",
            controle: { piece: "UFR", en: "UFR", autocollant: "U", vers: "R" },
          },
        ],
      },
    ],
  },
];

/** Lecture des mouvements, pour la légende et les infobulles (sens contrôlés par le script). */
export const NOTATION = [
  {
    face: "R",
    nom: "Droite",
    horaire: "La face de droite monte",
    inverse: "La face de droite descend",
    double: "Demi-tour de la face de droite",
  },
  {
    face: "L",
    nom: "Gauche",
    horaire: "La face de gauche descend",
    inverse: "La face de gauche monte",
    double: "Demi-tour de la face de gauche",
  },
  {
    face: "U",
    nom: "Haut",
    horaire: "Le dessus tourne vers la gauche",
    inverse: "Le dessus tourne vers la droite",
    double: "Demi-tour du dessus",
  },
  {
    face: "D",
    nom: "Bas",
    horaire: "Le dessous tourne vers la droite",
    inverse: "Le dessous tourne vers la gauche",
    double: "Demi-tour du dessous",
  },
  {
    face: "F",
    nom: "Avant",
    horaire: "La face avant tourne dans le sens horaire",
    inverse: "La face avant tourne dans le sens antihoraire",
    double: "Demi-tour de la face avant",
  },
  {
    face: "B",
    nom: "Arrière",
    horaire: "La face arrière tourne, le haut part vers la gauche",
    inverse: "La face arrière tourne, le haut part vers la droite",
    double: "Demi-tour de la face arrière",
  },
];

export function decrire(mouvement) {
  const n = NOTATION.find((x) => x.face === mouvement.face);
  if (mouvement.quarts === 2) return n.double;
  return mouvement.quarts === 1 ? n.horaire : n.inverse;
}
