// Tous les réglages du jeu (durées en secondes).
export const V = Number(process.env.SPEED || 1); // accélérateur pour les tests
export const PROGRAMME = process.env.PROG?.split(',') || ['qcm','compte','quiz','devine','quiz','mime'];
export const TOTAL = 2000; // maximum possible à chaque jeu (les deux quiz généraux comptent ensemble)
export const POIDS = { 1: 1, 2: 1.5, 3: 2, 4: 3 }; // valeur relative des mots : facile, moyen, difficile, expert
export const C = {
  intro: 20, equipes: 10, avant: 3, epreuve: 7, resultat: 5, correction: 8, bilan: 20,
  qcm: { questions: 10, duree: 20 },
  compte: { manches: 8, duree: 15 },
  quiz: { culture: 4, film: 3, image: 3, dureeCulture: 35, dureeFilm: 45, dureeImage: 27 },
  devine: { indices: 5 },
  pret: 45,
  mime: { duree: 80, motsParNiveau: 2, motsPourMax: 6 },
  validation: { base: 12, parReponse: 12, max: 60 },
};
// Compte : [quantité min, max, secondes d'affichage, disposition]
export const MANCHES = [
  [5,8,3,'libre'],[7,10,3,'libre'],[9,12,3.5,'paquets'],[10,14,3.5,'libre'],
  [12,16,4,'paquets'],[14,18,4,'libre'],[15,19,4,'paquets'],[17,20,4,'libre'],
];
