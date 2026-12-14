// Vérifie chaque cas du mémo sur un cube simulé.
// Lancé avant chaque build : un algorithme faux, ou un schéma qui ne correspond pas
// à son titre, arrête le build.
//
//   node scripts/verifier-algos.js

import {
  algoInverse,
  appliquerTout,
  bienPlace,
  cubeResolu,
  etatDepuis,
  faceActuelle,
  lireAlgo,
  nomPosition,
  resolu,
  trouver,
} from "../src/lib/cube.js";
import { ETAPES } from "../src/lib/etapes.js";

let erreurs = 0;
let controles = 0;
const verifier = (condition, message) => {
  controles++;
  if (!condition) {
    erreurs++;
    console.error(`  ✗ ${message}`);
  }
};

const nbFaces = (c) => c.maison.filter((v) => v !== 0).length;
const tous = (etat, filtre, test) => etat.filter(filtre).every(test);

const croixBlanche = (e) => tous(e, (c) => c.maison[1] === -1 && nbFaces(c) === 2, resolu);
const coucheDuBas = (e) => tous(e, (c) => c.maison[1] === -1, resolu);
const deuxCouronnes = (e) => tous(e, (c) => c.maison[1] <= 0, resolu);
const aretesJaunesEnHaut = (e) =>
  tous(e, (c) => c.maison[1] === 1 && nbFaces(c) === 2, (c) => faceActuelle(c, "U") === "U");
const coinsPlaces = (e) => tous(e, (c) => c.maison[1] === 1 && nbFaces(c) === 3, bienPlace);
const aretesPlacees = (e) => tous(e, (c) => c.maison[1] === 1 && nbFaces(c) === 2, resolu);
const toutResolu = (e) => e.every(resolu);

/** Ce qui doit être acquis avant le cas, et ce que l'algorithme doit obtenir. */
const VERIFS = {
  premiereCouronne: { acquis: croixBlanche, objectif: coucheDuBas },
  deuxiemeCouronne: { acquis: coucheDuBas, objectif: deuxCouronnes },
  croixJaune: { acquis: deuxCouronnes, objectif: (e) => deuxCouronnes(e) && aretesJaunesEnHaut(e) },
  placerCoins: {
    acquis: (e) => deuxCouronnes(e) && aretesJaunesEnHaut(e),
    objectif: (e) => deuxCouronnes(e) && aretesJaunesEnHaut(e) && coinsPlaces(e),
  },
  placerAretes: {
    acquis: (e) => deuxCouronnes(e) && aretesJaunesEnHaut(e) && coinsPlaces(e),
    objectif: (e) => deuxCouronnes(e) && coinsPlaces(e) && aretesPlacees(e),
  },
  orienterCoins: {
    acquis: (e) => deuxCouronnes(e) && coinsPlaces(e) && aretesPlacees(e),
    objectif: toutResolu,
  },
};

const position = (nom) => {
  const p = [0, 0, 0];
  if (nom.includes("U")) p[1] = 1;
  if (nom.includes("D")) p[1] = -1;
  if (nom.includes("F")) p[2] = 1;
  if (nom.includes("B")) p[2] = -1;
  if (nom.includes("R")) p[0] = 1;
  if (nom.includes("L")) p[0] = -1;
  return p;
};
const occupant = (etat, nom) => etat.find((c) => nomPosition(c.pos) === nomPosition(position(nom)));

for (const etape of ETAPES) {
  for (const partie of etape.parties) {
    const { acquis, objectif } = VERIFS[partie.verif];
    for (const cas of partie.cas) {
      const nom = `Étape ${etape.numero}${partie.lettre ?? ""}, « ${cas.titre} »`;
      const depart = etatDepuis(...(cas.prepa ?? [algoInverse(cas.algo)]));
      const fin = appliquerTout(depart, lireAlgo(cas.algo).plat);
      verifier(acquis(depart), `${nom} : l'étape précédente n'est pas finie au départ`);
      verifier(!objectif(depart), `${nom} : rien à faire au départ`);
      verifier(objectif(fin), `${nom} : l'algorithme n'atteint pas l'objectif`);

      const c = cas.controle ?? {};
      if (c.piece) {
        const piece = trouver(depart, c.piece);
        verifier(nomPosition(piece.pos) === c.en, `${nom} : ${c.piece} devrait être en ${c.en}`);
        verifier(
          faceActuelle(piece, c.autocollant) === c.vers,
          `${nom} : l'autocollant ${c.autocollant} de ${c.piece} devrait regarder ${c.vers}`,
        );
      }
      if (c.jaunes) {
        const jaunes = depart
          .filter((p) => p.maison[1] === 1 && nbFaces(p) === 2 && faceActuelle(p, "U") === "U")
          .map((p) => nomPosition(p.pos))
          .sort();
        verifier(jaunes.join() === [...c.jaunes].sort().join(), `${nom} : arêtes jaunes ${jaunes} au lieu de ${c.jaunes}`);
      }
      if (c.cycle) {
        // La pièce en cycle[i] doit aller en cycle[i + 1].
        c.cycle.forEach((ici, i) => {
          const suivante = c.cycle[(i + 1) % c.cycle.length];
          const piece = occupant(depart, ici);
          verifier(
            nomPosition(piece.maison) === nomPosition(position(suivante)),
            `${nom} : la pièce en ${ici} devrait partir en ${suivante}`,
          );
        });
      }
    }
  }
}

// Astuce de l'étape 1 : R U R' U' remonte le coin du bas devant à droite.
{
  const etat = appliquerTout(cubeResolu(), lireAlgo("R U R' U'").plat);
  verifier(nomPosition(trouver(etat, "DFR").pos) === "UFR", "R U R' U' devrait remonter le coin DFR en UFR");
}

// Légende de la notation : sens de chaque quart de tour.
for (const [algo, piece, arrivee] of [
  ["R", "DFR", "UFR"], // la face de droite monte
  ["L", "UFL", "DFL"], // la face de gauche descend
  ["U", "UFR", "UFL"], // le dessus tourne vers la gauche
  ["D", "DFL", "DFR"], // le dessous tourne vers la droite
  ["F", "UFL", "UFR"], // sens horaire vu de face
  ["B", "UBR", "UBL"], // la rangée du fond part vers la gauche
]) {
  const etat = appliquerTout(cubeResolu(), lireAlgo(algo).plat);
  verifier(nomPosition(trouver(etat, piece).pos) === arrivee, `Notation ${algo} : ${piece} devrait aller en ${arrivee}`);
}

// Consigne de l'étape 4A, sur les 24 permutations possibles des coins du dessus.
// Positions dans l'ordre d'un U : UFR, UFL, UBL, UBR.
{
  const permutations = (a) =>
    a.length <= 1 ? [a] : a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r]));
  const tourner = (p) => p.map((_, i) => p[(i + 3) % 4]);
  const places = (p) => p.filter((v, i) => v === i).length;
  // Algorithme, coin j tenu devant à droite : j+1 → j+2 → j+3 → j+1.
  const algo = (p, j) => {
    const [a, b, c] = [1, 2, 3].map((k) => (j + k) % 4);
    const q = [...p];
    q[b] = p[a];
    q[c] = p[b];
    q[a] = p[c];
    return q;
  };
  for (const depart of permutations([0, 1, 2, 3])) {
    let p = depart;
    let fini = false;
    for (let passage = 0; passage < 3 && !fini; passage++) {
      let q = p;
      let tours = 0;
      while (tours < 4 && ![1, 4].includes(places(q))) {
        q = tourner(q);
        tours++;
      }
      if (tours === 4) {
        p = algo(p, 0);
        continue;
      }
      p = q;
      const j = p.findIndex((v, i) => v === i);
      if (places(p) === 1) p = algo(p, j);
      if (places(p) === 1) p = algo(p, j);
      fini = places(p) === 4;
    }
    verifier(fini, `Consigne 4A : les coins ${depart} ne se placent pas`);
  }
}

if (erreurs) {
  console.error(`\n${erreurs} erreur(s) sur ${controles} contrôles.`);
  process.exit(1);
}
console.log(`Algorithmes vérifiés : ${controles} contrôles, aucune erreur.`);
