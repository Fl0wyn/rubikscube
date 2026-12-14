<script setup>
// Cube en CSS 3D : 26 cubies placés par matrix3d, une couche qui tourne pendant un mouvement.
// Le parent fournit l'état (`cubies`) et le mouvement en cours ; une fois la durée écoulée,
// il passe à l'état suivant et remet `mouvement` à null dans la même mise à jour.
import { computed, nextTick, ref, watch } from "vue";
import { COULEURS, dansCouche, facesDe, rotationCouche, transformCubie } from "@/lib/cube.js";

const props = defineProps({
  cubies: { type: Array, required: true },
  /** (maison, face) => booléen : autocollant affiché en couleur, ou gris. */
  masque: { type: Function, default: null },
  mouvement: { type: Object, default: null },
  duree: { type: Number, default: 380 },
  vue: { type: Object, default: () => ({ x: -30, y: -45 }) },
  /** Faux : cube décoratif, sans glisser ni clavier. */
  orientable: { type: Boolean, default: true },
  etiquette: { type: String, default: "Rubik's Cube" },
});

const FACES_CUBIE = ["U", "D", "F", "B", "R", "L"];

// Les autocollants ne dépendent que de la position d'origine du cubie : ils tournent avec lui.
const habillage = computed(() => {
  const carte = new Map();
  for (const c of props.cubies) {
    const exterieures = facesDe(c.maison);
    carte.set(
      c.id,
      FACES_CUBIE.map((face) => {
        let couleur = null;
        if (exterieures.includes(face)) couleur = props.masque && !props.masque(c.maison, face) ? "gris" : COULEURS[face];
        return { face, couleur };
      }),
    );
  }
  return carte;
});

// Deux temps : la couche s'affiche à 0°, puis part vers son angle final avec une transition.
const tourne = ref(false);
const racine = ref(null);

watch(
  () => props.mouvement,
  async (m) => {
    tourne.value = false;
    if (!m || props.duree === 0) return;
    await nextTick();
    // Force le calcul des styles : la transition part bien de 0°.
    void racine.value?.offsetWidth;
    if (props.mouvement === m) tourne.value = true;
  },
);

const rendus = computed(() =>
  props.cubies.map((c) => {
    const base = transformCubie(c);
    if (!props.mouvement || !dansCouche(c, props.mouvement)) return { id: c.id, transform: base, transition: "none" };
    return {
      id: c.id,
      transform: `${rotationCouche(props.mouvement, tourne.value ? 1 : 0)} ${base}`,
      transition: tourne.value ? `transform ${props.duree}ms cubic-bezier(0.45, 0.05, 0.3, 1)` : "none",
    };
  }),
);

// ——— Orientation de la vue : glisser, flèches du clavier, double-clic pour revenir ———
const rx = ref(props.vue.x);
const ry = ref(props.vue.y);
watch(
  () => props.vue,
  (v) => {
    rx.value = v.x;
    ry.value = v.y;
  },
);

const borner = (v) => Math.max(-85, Math.min(85, v));
let glisse = null;

function appui(e) {
  if (!props.orientable || e.button !== 0) return;
  glisse = { id: e.pointerId, x: e.clientX, y: e.clientY, rx: rx.value, ry: ry.value };
  racine.value.setPointerCapture(e.pointerId);
}
function deplacement(e) {
  if (!glisse || e.pointerId !== glisse.id) return;
  ry.value = glisse.ry + (e.clientX - glisse.x) * 0.5;
  rx.value = borner(glisse.rx - (e.clientY - glisse.y) * 0.5);
}
function relache() {
  glisse = null;
}
function recentrer() {
  rx.value = props.vue.x;
  ry.value = props.vue.y;
}
function clavier(e) {
  const pas = 15;
  const actions = {
    ArrowLeft: () => (ry.value -= pas),
    ArrowRight: () => (ry.value += pas),
    ArrowUp: () => (rx.value = borner(rx.value - pas)),
    ArrowDown: () => (rx.value = borner(rx.value + pas)),
    Home: recentrer,
  };
  if (!actions[e.key]) return;
  e.preventDefault();
  actions[e.key]();
}

const libelle = computed(() =>
  props.orientable ? `${props.etiquette}. Glisser ou utiliser les flèches pour tourner la vue.` : props.etiquette,
);
</script>

<template>
  <div
    ref="racine"
    class="scene"
    :class="{ orientable }"
    role="img"
    :aria-label="libelle"
    :tabindex="orientable ? 0 : undefined"
    @pointerdown="appui"
    @pointermove="deplacement"
    @pointerup="relache"
    @pointercancel="relache"
    @dblclick="orientable && recentrer()"
    @keydown="orientable && clavier($event)"
  >
    <div class="cube3d" :style="{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }">
      <div
        v-for="c in rendus"
        :key="c.id"
        class="cubie"
        :style="{ transform: c.transform, transition: c.transition }"
      >
        <div v-for="f in habillage.get(c.id)" :key="f.face" :class="['face', `face-${f.face}`]">
          <span v-if="f.couleur" :class="['autocollant', `c-${f.couleur}`]" />
        </div>
      </div>
    </div>
  </div>
</template>
