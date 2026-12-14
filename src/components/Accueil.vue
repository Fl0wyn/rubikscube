<script setup>
// En-tête de page : présentation et un grand cube à mélanger.
import { computed, onBeforeUnmount, ref, shallowRef } from "vue";
import { FACES, appliquer, appliquerTout, cubeResolu, inverserAlgo } from "@/lib/cube.js";
import { attendre, mouvementReduit } from "@/composables/mouvementReduit.js";
import Cube3D from "./Cube3D.vue";

const etat = shallowRef(cubeResolu());
const mouvement = ref(null);
const suite = ref([]);
const occupe = ref(false);
const duree = computed(() => (mouvementReduit.value ? 0 : 140));

let jeton = 0;
onBeforeUnmount(() => jeton++);

function hasard(n) {
  const faces = Object.keys(FACES);
  const quarts = [1, -1, 2];
  const liste = [];
  while (liste.length < n) {
    const face = faces[Math.floor(Math.random() * faces.length)];
    const precedent = liste.at(-1);
    // Pas deux fois la même face, ni la face opposée juste après (même axe).
    if (precedent && FACES[precedent.face].axe === FACES[face].axe) continue;
    const q = quarts[Math.floor(Math.random() * 3)];
    liste.push({ face, quarts: q, texte: face + (q === 2 ? "2" : q === -1 ? "'" : "") });
  }
  return liste;
}

async function jouer(mouvements) {
  occupe.value = true;
  const monJeton = ++jeton;
  if (duree.value === 0) {
    etat.value = appliquerTout(etat.value, mouvements);
  } else {
    for (const m of mouvements) {
      mouvement.value = m;
      await attendre(duree.value + 20);
      if (monJeton !== jeton) return;
      etat.value = appliquer(etat.value, m);
      mouvement.value = null;
      await attendre(15);
    }
  }
  occupe.value = false;
}

function melanger() {
  const nouveaux = hasard(20);
  suite.value = [...suite.value, ...nouveaux];
  jouer(nouveaux);
}

function resoudre() {
  const retour = inverserAlgo(suite.value);
  suite.value = [];
  jouer(retour);
}
</script>

<template>
  <section class="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-6 sm:pt-16 lg:grid-cols-[1.15fr_1fr]">
    <div>
      <p class="text-sm font-semibold tracking-wider text-accent uppercase">Méthode débutant · couche par couche</p>
      <h1 class="mt-3 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
        Résoudre le Rubik's Cube en quatre étapes
      </h1>
      <p class="mt-5 max-w-prose text-lg text-pretty text-doux">
        Les cas à reconnaître et leurs algorithmes, étape par étape. Chaque cube rejoue son algorithme coup par coup
        et se tourne à la souris ou au doigt pour être vu sous tous les angles.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a
          href="#etape-1"
          class="rounded-full bg-accent px-5 py-2.5 font-semibold text-sur-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Commencer
        </a>
        <a
          href="#notation"
          class="rounded-full border border-bord bg-surface px-5 py-2.5 font-semibold transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
        >
          Lire la notation
        </a>
      </div>
    </div>

    <div class="flex flex-col items-center gap-4 rounded-3xl border border-bord bg-surface p-5 shadow-sm">
      <Cube3D
        class="[--s:48px] sm:[--s:64px]"
        :cubies="etat"
        :mouvement="mouvement"
        :duree="duree"
        etiquette="Rubik's Cube à mélanger"
      />
      <p class="min-h-[2.75rem] max-w-full text-center font-mono text-xs leading-relaxed text-pretty text-doux">
        {{ suite.length ? suite.map((m) => m.texte).join(" ") : "Glisser pour tourner le cube." }}
      </p>
      <div class="flex gap-3">
        <button
          type="button"
          class="rounded-full bg-accent px-5 py-2 font-semibold text-sur-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
          :disabled="occupe"
          @click="melanger"
        >
          Mélanger
        </button>
        <button
          type="button"
          class="rounded-full border border-bord px-5 py-2 font-semibold transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
          :disabled="occupe || !suite.length"
          @click="resoudre"
        >
          Résoudre
        </button>
      </div>
    </div>
  </section>
</template>
