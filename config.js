// Tous les réglages du jeu (durées en secondes).
export const V = Number(process.env.SPEED || 1); // accélérateur pour les tests
export const PROGRAMME = process.env.PROG?.split(',') || ['qcm','compte','devine','quiz','devine','quiz','mime'];
export const C = {
  intro: 20, equipes: 10, avant: 3, epreuve: 7, resultat: 5, correction: 8, bilan: 20,
  qcm: { questions: 10, duree: 20 },
  compte: { manches: 8, duree: 15 },
  quiz: { culture: 4, film: 3, image: 3, dureeCulture: 35, dureeFilm: 45, dureeImage: 40 },
  equipe: { passagesMin: 4, passagesMax: 6, pret: 45, confirmation: 6, indices: 5, points: { 1: 100, 2: 150, 3: 200, 4: 300 } },
  mime: { duree: 80 },
  validation: { base: 20, parReponse: 12, max: 180 },
};
// Compte : [quantité min, max, secondes d'affichage, disposition]
export const MANCHES = [
  [6,10,4,'libre'],[9,14,4,'grille'],[12,18,4,'cercle'],[16,24,4.5,'libre'],
  [22,32,5,'paquets'],[28,40,5,'grille'],[36,52,5,'libre'],[50,75,6,'paquets'],
];
