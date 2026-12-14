import { readonly, ref } from "vue";

// Préférence « réduire les animations » du système, suivie en direct.
const requete = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
const reduit = ref(requete?.matches ?? false);
requete?.addEventListener("change", (e) => {
  reduit.value = e.matches;
});

export const mouvementReduit = readonly(reduit);

/** Pause de `ms` millisecondes. Les appelants vérifient ensuite qu'ils n'ont pas été interrompus. */
export const attendre = (ms) => new Promise((fin) => setTimeout(fin, ms));
