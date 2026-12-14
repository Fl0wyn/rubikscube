<script setup>
// Suite de mouvements d'un cas : pictogrammes cliquables, coup en cours mis en avant.
import { computed } from "vue";
import { decrire } from "@/lib/etapes.js";
import Picto from "./Picto.vue";

const props = defineProps({
  groupes: { type: Array, required: true },
  /** Indice (dans la liste à plat) du coup en cours ou du prochain coup. */
  actif: { type: Number, default: -1 },
  enCours: { type: Boolean, default: false },
  /** Vrai dès que la lecture a commencé : les groupes répétés affichent alors leur passage. */
  demarre: { type: Boolean, default: false },
});
defineEmits(["choisir"]);

// Pour chaque groupe : où il commence dans la liste à plat, et où en est sa répétition.
const blocs = computed(() => {
  let debut = 0;
  return props.groupes.map((g) => {
    const longueur = g.mouvements.length * g.fois;
    const bloc = { ...g, debut };
    const relatif = props.actif - debut;
    bloc.dedans = relatif >= 0 && relatif < longueur;
    bloc.passage = bloc.dedans ? Math.floor(relatif / g.mouvements.length) + 1 : 0;
    bloc.coup = bloc.dedans ? relatif % g.mouvements.length : -1;
    bloc.fini = props.actif >= debut + longueur;
    debut += longueur;
    return bloc;
  });
});
</script>

<template>
  <ol class="flex flex-wrap items-stretch gap-x-2 gap-y-3" aria-label="Algorithme">
    <li
      v-for="(b, gi) in blocs"
      :key="gi"
      class="relative flex items-end gap-0.5 rounded-xl"
      :class="b.fois > 1 ? 'border border-dashed border-bord bg-surface-2 px-1 pt-1 pb-0.5' : ''"
    >
      <button
        v-for="(m, k) in b.mouvements"
        :key="k"
        type="button"
        class="flex flex-col items-center gap-0.5 rounded-lg px-1 pt-1 pb-0.5 transition-colors hover:bg-accent-doux focus-visible:outline-2 focus-visible:outline-accent"
        :class="[
          b.coup === k && (enCours ? 'bg-accent text-sur-accent hover:bg-accent' : 'bg-accent-doux ring-1 ring-accent'),
          b.fois === 1 && (b.fini || (b.dedans && k < b.coup)) ? 'opacity-50' : '',
        ]"
        :title="`${m.texte} : ${decrire(m)}`"
        :aria-label="`Jouer ${m.texte} : ${decrire(m)}`"
        @click="$emit('choisir', b.debut + k)"
      >
        <Picto :face="m.face" :quarts="m.quarts" :taille="30" />
        <span class="font-mono text-[0.8rem] leading-none font-semibold">{{ m.texte }}</span>
      </button>
      <span
        v-if="b.fois > 1"
        class="absolute -top-2.5 -right-2 rounded-full px-1.5 py-0.5 font-mono text-[0.7rem] font-bold leading-none tabular-nums"
        :class="demarre && b.dedans ? 'bg-accent text-sur-accent' : 'bg-texte text-fond'"
      >
        {{ demarre && b.dedans ? `${b.passage}/${b.fois}` : `×${b.fois}` }}
      </span>
    </li>
  </ol>
</template>
