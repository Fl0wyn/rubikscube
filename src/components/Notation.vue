<script setup>
import { NOTATION } from "@/lib/etapes.js";
import Picto from "./Picto.vue";
</script>

<template>
  <section id="notation" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-12" aria-labelledby="titre-notation">
    <h2 id="titre-notation" class="text-2xl font-bold tracking-tight sm:text-3xl">Lire un algorithme</h2>
    <div class="mt-3 max-w-prose space-y-2 text-pretty text-doux">
      <p>
        Chaque lettre désigne une face, tournée d'un quart de tour dans le sens horaire quand on la regarde en face.
        L'apostrophe tourne dans l'autre sens (<span class="font-mono text-texte">R'</span>), le 2 fait un demi-tour
        (<span class="font-mono text-texte">U2</span>). Une suite encadrée marquée
        <span class="font-mono text-texte">×3</span> se répète trois fois.
      </p>
      <p>Sur tous les schémas, le cube est tenu blanc en bas, vert devant et orange à droite.</p>
    </div>

    <ul class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="n in NOTATION" :key="n.face" class="rounded-2xl border border-bord bg-surface p-4">
        <p class="flex items-baseline gap-2">
          <span class="font-mono text-xl font-bold">{{ n.face }}</span>
          <span class="font-semibold">{{ n.nom }}</span>
        </p>
        <dl class="mt-3 space-y-3">
          <div v-for="[quarts, texte] in [[1, n.horaire], [-1, n.inverse]]" :key="quarts" class="flex items-center gap-3">
            <dt class="flex w-14 shrink-0 flex-col items-center gap-0.5">
              <Picto :face="n.face" :quarts="quarts" :taille="40" />
              <span class="font-mono text-sm font-semibold">{{ n.face }}{{ quarts === -1 ? "'" : "" }}</span>
            </dt>
            <dd class="text-sm text-pretty text-doux">{{ texte }}</dd>
          </div>
        </dl>
      </li>
    </ul>
  </section>
</template>
