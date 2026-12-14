<script setup>
// Un cas : le cube dans la situation de départ, l'algorithme, et les commandes de lecture.
import { computed, onBeforeUnmount, ref } from "vue";
import { algoInverse, appliquer, etatDepuis, inverserMouvement, lireAlgo } from "@/lib/cube.js";
import { MASQUES, VUES } from "@/lib/etapes.js";
import { attendre, mouvementReduit } from "@/composables/mouvementReduit.js";
import Algo from "./Algo.vue";
import Cube3D from "./Cube3D.vue";

const props = defineProps({
  cas: { type: Object, required: true },
  numero: { type: Number, required: true },
  masque: { type: String, default: "tout" },
  vue: { type: String, default: "normale" },
});

const algo = computed(() => lireAlgo(props.cas.algo));
const total = computed(() => algo.value.plat.length);

// Tous les états, du départ à la fin : avancer ou reculer revient à changer d'indice.
const etats = computed(() => {
  let etat = etatDepuis(...(props.cas.prepa ?? [algoInverse(props.cas.algo)]));
  const liste = [etat];
  for (const m of algo.value.plat) {
    etat = appliquer(etat, m);
    liste.push(etat);
  }
  return liste;
});

const index = ref(0);
const mouvement = ref(null);
const enLecture = ref(false);
const duree = computed(() => (mouvementReduit.value ? 0 : 380));

// Chaque interruption (recommencer, choisir un coup) change le jeton : les attentes en cours s'abandonnent.
let jeton = 0;
onBeforeUnmount(() => jeton++);

async function pas(sens) {
  const cible = index.value + sens;
  if (mouvement.value || cible < 0 || cible > total.value) return false;
  const monJeton = jeton;
  mouvement.value = sens > 0 ? algo.value.plat[index.value] : inverserMouvement(algo.value.plat[cible]);
  await attendre(duree.value + 30);
  if (monJeton !== jeton) return false;
  index.value = cible;
  mouvement.value = null;
  return true;
}

function interrompre() {
  jeton++;
  mouvement.value = null;
  enLecture.value = false;
}

async function lire() {
  if (enLecture.value) {
    // Pause : le coup en cours se termine, puis la lecture s'arrête.
    enLecture.value = false;
    return;
  }
  if (mouvement.value) return;
  if (index.value >= total.value) {
    interrompre();
    index.value = 0;
    await attendre(300);
  }
  const monJeton = jeton;
  enLecture.value = true;
  while (enLecture.value && index.value < total.value && monJeton === jeton) {
    if (!(await pas(1))) break;
    await attendre(mouvementReduit.value ? 450 : 90);
  }
  if (monJeton === jeton) enLecture.value = false;
}

function avancer(sens) {
  enLecture.value = false;
  pas(sens);
}

function recommencer() {
  interrompre();
  index.value = 0;
}

async function choisir(i) {
  interrompre();
  index.value = i;
  await attendre(30);
  pas(1);
}

const masque = computed(() => MASQUES[props.masque]);
const fini = computed(() => index.value >= total.value);
const actif = computed(() => (fini.value ? -1 : index.value));
const occupe = computed(() => mouvement.value !== null);
</script>

<template>
  <article class="flex flex-col gap-4 rounded-2xl border border-bord bg-surface p-4 shadow-sm sm:p-5">
    <header class="flex items-start justify-between gap-3">
      <div>
        <p class="text-xs font-semibold tracking-wider text-doux uppercase">Cas {{ numero }}</p>
        <h4 class="mt-0.5 font-semibold text-balance">{{ cas.titre }}</h4>
      </div>
      <p class="shrink-0 pt-0.5 font-mono text-xs text-doux tabular-nums" aria-live="off">
        {{ index }} / {{ total }}
      </p>
    </header>

    <div class="relative grid place-items-center overflow-hidden rounded-xl bg-surface-2">
      <Cube3D
        :cubies="etats[index]"
        :masque="masque"
        :mouvement="mouvement"
        :duree="duree"
        :vue="VUES[vue]"
        :etiquette="`Cas ${numero} : ${cas.titre}`"
      />
      <div class="absolute inset-x-0 bottom-0 h-1 bg-bord/60">
        <div
          class="h-full bg-accent transition-[width] duration-300"
          :style="{ width: `${(index / total) * 100}%` }"
        />
      </div>
    </div>

    <Algo
      :groupes="algo.groupes"
      :actif="actif"
      :en-cours="occupe"
      :demarre="index > 0 || occupe"
      @choisir="choisir"
    />

    <p v-if="cas.note" class="text-sm text-pretty text-doux">{{ cas.note }}</p>

    <div class="mt-auto flex items-center gap-2">
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full border border-bord transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
        aria-label="Recommencer"
        title="Recommencer"
        :disabled="index === 0 && !occupe"
        @click="recommencer"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" />
        </svg>
      </button>
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full border border-bord transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
        aria-label="Coup précédent"
        title="Coup précédent"
        :disabled="index === 0 || occupe"
        @click="avancer(-1)"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        class="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 font-semibold text-sur-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        @click="lire"
      >
        <svg v-if="enLecture" viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
          <rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>
        <svg v-else viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
          <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
        </svg>
        {{ enLecture ? "Pause" : fini ? "Rejouer" : index > 0 ? "Reprendre" : "Lire" }}
      </button>
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full border border-bord transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
        aria-label="Coup suivant"
        title="Coup suivant"
        :disabled="fini || occupe"
        @click="avancer(1)"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </div>
  </article>
</template>
