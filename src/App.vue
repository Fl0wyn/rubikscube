<script setup>
import Accueil from "@/components/Accueil.vue";
import EnTete from "@/components/EnTete.vue";
import Etape from "@/components/Etape.vue";
import Notation from "@/components/Notation.vue";
import PiedDePage from "@/components/PiedDePage.vue";
import Sommaire from "@/components/Sommaire.vue";
import { ETAPES } from "@/lib/etapes.js";
</script>

<template>
  <EnTete />
  <main>
    <Accueil />
    <Sommaire />
    <Notation />
    <Etape v-for="etape in ETAPES" :key="etape.id" :etape="etape" />
  </main>
  <PiedDePage />
</template>
