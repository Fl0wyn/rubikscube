<script setup>
import { cubeResolu } from "@/lib/cube.js";
import Cube3D from "./Cube3D.vue";

const resolu = cubeResolu();
const annee = new Date().getFullYear();
</script>

<template>
  <section id="fin" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-12" aria-labelledby="titre-fin">
    <div class="flex flex-col items-center gap-6 rounded-3xl border border-bord bg-surface p-8 text-center sm:flex-row sm:text-left">
      <Cube3D class="shrink-0 [--s:36px]" :cubies="resolu" etiquette="Rubik's Cube résolu" />
      <div>
        <h2 id="titre-fin" class="text-2xl font-bold tracking-tight sm:text-3xl">Terminé !</h2>
        <p class="mt-2 max-w-prose text-pretty text-doux">
          Les six faces sont faites. Mélanger et recommencer : c'est en refaisant les cas qu'on finit par les
          reconnaître d'un coup d'œil.
        </p>
      </div>
    </div>
  </section>

  <footer class="border-t border-bord py-10 text-center text-sm text-doux">
    <p>
      © {{ annee }} Mémo Rubik's Cube ·
      <a href="https://github.com/Fl0wyn/rubikscube" class="underline-offset-4 hover:text-texte hover:underline">
        code source
      </a>
      sous licence GPL-3.0
    </p>
  </footer>
</template>
