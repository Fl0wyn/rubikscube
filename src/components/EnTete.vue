<script setup>
import { ETAPES } from "@/lib/etapes.js";
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-bord bg-fond/85 backdrop-blur-md">
    <div class="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
      <a
        href="#"
        class="flex shrink-0 items-center gap-2 font-bold focus-visible:outline-2 focus-visible:outline-accent"
        aria-label="Mémo Rubik's Cube, haut de page"
      >
        <img src="/logo.svg" alt="" class="size-6" />
        <span class="max-[420px]:hidden">Mémo Rubik's Cube</span>
      </a>
      <nav aria-label="Sections" class="ml-auto min-w-0 overflow-x-auto">
        <ul class="flex items-center gap-1 text-sm whitespace-nowrap">
          <li class="max-sm:hidden">
            <a href="#notation" class="rounded-full px-3 py-1.5 text-doux transition-colors hover:bg-surface-2 hover:text-texte">
              Notation
            </a>
          </li>
          <li v-for="e in ETAPES" :key="e.id">
            <a
              :href="`#${e.id}`"
              class="grid size-8 place-items-center rounded-full font-semibold text-doux transition-colors hover:bg-surface-2 hover:text-texte"
              :aria-label="`Étape ${e.numero} : ${e.titre}`"
              :title="e.titre"
            >
              {{ e.numero }}
            </a>
          </li>
        </ul>
      </nav>
      <a
        href="https://github.com/Fl0wyn/rubikscube"
        class="grid size-8 shrink-0 place-items-center rounded-full text-doux transition-colors hover:bg-surface-2 hover:text-texte"
        aria-label="Code source sur GitHub"
        title="Code source sur GitHub"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true">
          <path
            d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"
          />
        </svg>
      </a>
    </div>
  </header>
</template>
