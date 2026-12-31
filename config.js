// Tous les réglages du jeu (durées en secondes).
export const V = Number(process.env.SPEED || 1); // accélérateur pour les tests
export const PROGRAMME = process.env.PROG?.split(',') || ['qcm','compte','quiz','devine','quiz','mime'];
export const TOTAL = 2000; // maximum possible à chaque jeu (les deux quiz généraux comptent ensemble)
export const POIDS = { 1: 1, 2: 1.5, 3: 2, 4: 3 }; // valeur relative des mots : facile, moyen, difficile, expert
export const CHANCES = { 1: .45, 2: .35, 3: .14, 4: .06 }; // tirage des mots après les premiers faciles : surtout facile et moyen
export const C = {
  intro: 20, introEquipe: 40, equipes: 10, avant: 3, epreuve: 7, resultat: 5, correctionQcm: 9, correctionQuiz: 16, minimum: 6, // minimum : durée d'affichage des réponses même si tout le monde est prêt
  bilan: 20,
  qcm: { questions: 16, duree: 20 },
  compte: { manches: 5, duree: 15 },
  quiz: { culture: 3, film: 3, image: 3, dureeCulture: 35, dureeFilm: 45, dureeImage: 24, imageNette: 13 }, // image totalement nette après 13 s, donc visible 11 s
  equipe: { duree: 80, grace: 5, motsPourMax: 6 }, // devine le mot et mime
  faciles: 3, // premiers mots toujours faciles, ensuite difficulté au hasard
  pret: 45,
  validation: { base: 12, parReponse: 12, max: 60 },
};
// Compte : [quantité min, max, secondes d'affichage, disposition]
export const MANCHES = [
  [6,9,5,'libre'],[9,12,5.5,'paquets'],[12,15,5.5,'libre'],[14,18,6,'paquets'],[17,20,6,'libre'],
];
