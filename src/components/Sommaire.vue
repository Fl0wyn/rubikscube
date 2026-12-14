<script setup>
// Les quatre étapes en un coup d'œil, avec le cube tel qu'il doit être à la fin de chacune.
import { cubeResolu } from "@/lib/cube.js";
import { ETAPES, MASQUES, VUES } from "@/lib/etapes.js";
import Cube3D from "./Cube3D.vue";

const resolu = cubeResolu();
</script>

<template>
  <nav aria-label="Étapes" class="mx-auto max-w-6xl px-4 py-6">
    <ol class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="etape in ETAPES" :key="etape.id">
        <a
          :href="`#${etape.id}`"
          class="group flex h-full items-center gap-3 rounded-2xl border border-bord bg-surface p-3 pr-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Cube3D
            class="shrink-0 [--s:17px]"
            :cubies="resolu"
            :masque="MASQUES[etape.objectif.masque]"
            :vue="VUES[etape.objectif.vue]"
            :orientable="false"
            :etiquette="`Cube à la fin de l'étape ${etape.numero}`"
          />
          <span>
            <span class="block text-xs font-semibold tracking-wider text-doux uppercase">Étape {{ etape.numero }}</span>
            <span class="block font-semibold group-hover:text-accent">{{ etape.titre }}</span>
            <span class="block text-sm text-doux">{{ etape.sousTitre }}</span>
          </span>
        </a>
      </li>
    </ol>
  </nav>
</template>
