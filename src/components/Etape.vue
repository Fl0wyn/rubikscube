<script setup>
import LecteurCas from "./LecteurCas.vue";

defineProps({
  etape: { type: Object, required: true },
});
</script>

<template>
  <section :id="etape.id" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-12" :aria-labelledby="`titre-${etape.id}`">
    <header class="flex items-center gap-4">
      <span
        class="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-2xl font-extrabold text-sur-accent"
        aria-hidden="true"
      >
        {{ etape.numero }}
      </span>
      <div>
        <h2 :id="`titre-${etape.id}`" class="text-2xl font-bold tracking-tight sm:text-3xl">
          <span class="sr-only">Étape {{ etape.numero }} : </span>{{ etape.titre }}
        </h2>
        <p class="text-doux">{{ etape.sousTitre }}</p>
      </div>
    </header>

    <div v-for="(partie, p) in etape.parties" :key="p" :class="p > 0 ? 'mt-14' : 'mt-6'">
      <h3 v-if="partie.lettre" class="flex items-baseline gap-2 text-xl font-bold">
        <span class="font-mono text-accent">{{ etape.numero }}{{ partie.lettre }}</span>
        {{ partie.titre }}
      </h3>
      <div class="mt-3 grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <p class="text-pretty">{{ partie.intro }}</p>
        <ol class="list-decimal space-y-1.5 pl-5 text-pretty text-doux marker:font-semibold marker:text-accent">
          <li v-for="(c, i) in partie.consignes" :key="i">{{ c }}</li>
        </ol>
      </div>
      <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <LecteurCas
          v-for="(cas, i) in partie.cas"
          :key="cas.titre"
          :cas="cas"
          :numero="i + 1"
          :masque="partie.masque"
          :vue="partie.vue"
        />
      </div>
    </div>
  </section>
</template>
