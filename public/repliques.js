// Répliques tirées au hasard. Ajoute ou retire des lignes librement (une par ligne, pas de point final)
const L = t => t.trim().split('\n');
export default {
qcm: L(`
Quatre réponses, une seule bonne. Un singe ferait 25 %
Le hasard est autorisé. La honte aussi
Si tu hésites, ton instinct a probablement tort aussi
Le moment idéal pour regretter le collège
Une chance sur quatre, et tu vas quand même te rater
Ton diplôme ne te sauvera pas ici
Choisis une couleur, c'est déjà beaucoup te demander
Même un poulpe ferait ça sans trembler
La bonne réponse est à l'écran. C'est cadeau, et pourtant
Un quiz, et enfin des preuves`),
compte: L(`
Des objets apparaissent quelques secondes. Compte-les, si tu sais encore
Après le troisième verre, tout est en double
Compter, ce truc que tu fais mal depuis le CP
Tes yeux vont te trahir, comme les autres
Ton banquier sait déjà que tu comptes mal
Dix doigts ne suffiront pas
Un exercice de maternelle, donc à ta portée. Peut-être
Pour une fois que quelqu'un compte sur toi
Bienvenue chez l'ophtalmo`),
devine: L(`
Un joueur tourne le dos à l'écran, son équipe lui fait deviner le mot
Dos à l'écran, face à tes amis. La pire des deux vues
On va enfin savoir qui a du vocabulaire
Un mot par indice. Pour une fois, faites court
Vos couples ne s'en remettront pas
Communiquer, cette compétence que personne ici n'a
Tourner le dos à ses amis, mais officiellement
Le dictionnaire décline toute responsabilité`),
quiz: L(`
Culture, films massacrés, images illisibles. Réponds sans Google, on te voit
Le moment où tes études doivent servir
Tes amis vont te juger. Officiellement, cette fois
L'orthographe est pardonnée. Le reste non
Fais comme au bureau, invente avec aplomb
Ici pas de cases à cocher, il faut réellement savoir
Ta culture générale va prendre l'air
Range ce navigateur, on a dit sans tricher`),
mime: L(`
Un maximum de mots en 1 min 20. Ni parole, ni bruit, ni dignité
Ta dignité t'attend au vestiaire
Quelqu'un filme, c'est certain
Le théâtre a refusé ton dossier, voici ta revanche
Bouge. Mal, mais bouge
Le silence te va si bien, profitons-en
Molière se retourne déjà
Marceau avait du talent. Toi, tu as 1 min 20`),
culture: L(`
Ce que l'école a tenté de t'apprendre
Des années d'impôts pour en arriver là
Sors ce que tu dis savoir en soirée
Wikipédia ne viendra pas t'aider
Tout ce que tu as oublié le lendemain du bac
Le vide, mais en version chronométrée
On va vérifier si quelqu'un écoutait en classe`),
film: L(`
Retrouve le film derrière ce résumé honteux
Le résumé est nul, comme tes goûts
Des chefs-d'œuvre, racontés par quelqu'un qui dormait
Le cinéma ne s'en remettra pas
Le critique a été licencié depuis
Résumé écrit au dos d'un ticket de caisse
Tu l'as vu trois fois et tu ne trouveras pas`),
image: L(`
L'image devient nette petit à petit. Comme tes souvenirs, mais à l'envers
Voici le monde vu par toi à 4 h du matin
Plisse les yeux, ça n'aide pas mais c'est drôle
Budget image coupé, débrouille-toi
La qualité de tes photos de vacances
Non, ce n'est pas ta vue. Enfin, pas seulement
Des carrés, encore des carrés`),
verrou: L(`
Trop tard pour regretter
C'est gravé, comme sur une tombe
Courage ou inconscience, on tranchera plus tard
On fera semblant de ne pas avoir vu
Tu avais l'air de savoir, c'est touchant
Même ton ex aurait hésité davantage
Validé. La raison, elle, n'est pas venue
Assume maintenant
De l'audace, vu ton historique
Repose en paix, petite réponse
Ton cerveau te remercie d'avoir arrêté
On transmettra à tes proches
Aucun remboursement possible
Belle conviction, dommage pour la suite
Ta réponse a demandé l'asile ailleurs
Le mal est fait
On a vu des testaments plus réfléchis
Voilà, c'est envoyé. Tu peux paniquer
Le doute, c'était avant
Tu viens de signer sans lire, comme toujours
C'est noté, et ça restera
Ta famille sera prévenue
On archive ça dans le dossier « erreurs »
Une décision rapide, comme ton dernier mariage
Respire. Le pire est derrière, ou devant
Ça, c'est fait. Mal, mais fait
Quelle assurance pour si peu d'arguments
Le bouton marche. Pour le reste, on verra
Ton instinct a parlé. Il bégayait
Les historiens débattront de ce choix
Même la batterie de ton téléphone a soupiré
Bien. Ou pas. Suspense
Ta confiance fait plaisir à voir, c'est tout
Fin de la réflexion, si on peut dire
Tu aurais pu relire. Tu aurais dû
Une réponse de plus vers l'abîme
Maintenant, fais comme si tu savais
Les pompiers sont en route
Ton ange gardien vient de démissionner
Félicitations pour ta participation
Le destin prend note, en rigolant
Ça a le mérite d'exister
Impossible d'annuler, comme ta soirée de l'an dernier
Prends l'air détendu, les autres regardent
On a connu des pile ou face plus documentés`),
leve: L(`
Ça se passe sur le grand écran
L'écran, là-bas. Le grand rectangle
Ton téléphone survivra sans toi
Lâche ce téléphone, il n'a plus rien à te dire
Regarde ailleurs, pour une fois
Personne ne t'a écrit de toute façon
Le monde réel est au-dessus de ce téléphone
Plus haut. Encore. Voilà
Rien à voir ici, circule
Ta nuque a besoin d'exercice
Il y a des gens autour de toi, regarde
Tes notifications peuvent attendre, elles sont nulles
Ce petit écran te ment
Arrête de fixer ce texte, il n'aide pas
La vérité est ailleurs, environ deux mètres devant
Oui, c'est toi qu'on attend
Concentre-toi, ça va piquer
Prépare tes excuses
Fais craquer tes doigts, prends l'air important
La suite arrive. Tu n'es pas à la hauteur
Garde ton calme, ou ce qu'il en reste
Pose ce verre. Non, garde-le
Dernière chance de feindre l'intelligence
Le suspense est insoutenable. Non, je plaisante
Regarde devant, comme en voiture
Même ta grand-mère a déjà levé les yeux
Ton avenir se joue là-bas, pas ici
Tu lis encore ? C'est inquiétant
Allez, menton levé, dignité au sol
Une nouvelle occasion de décevoir`),
compter: L(`
Sur le grand écran, pas ici
Vite, ça disparaît comme tes économies
Cligner des yeux est un luxe
Un, deux, beaucoup
Ne compte pas sur tes voisins non plus
Pendant que tu lis ça, tu ne comptes pas
Lève la tête, malheur
Tu perds de précieuses secondes ici
Ce n'est pas ici que ça se compte
Trop tard, probablement
Tes doigts, puis tes orteils`),
estime: L(`
Fais semblant de savoir
Au pif, comme ta déclaration d'impôts
Un nombre. N'importe lequel, on sait bien
Ton estimation, sur ton téléphone
Inspire, expire, invente
Le doigt mouillé reste une méthode
Dis un chiffre avec autorité, ça passera
Regarde la réponse du voisin, il a tort aussi
Les statistiques ont commencé comme ça`),
bref: L(`
Regarde bien, ça ne dure pas
Comme le bonheur, ce sera bref
Ouvre grand les yeux
Quelques secondes, puis le néant
Prépare tes doigts, tu vas compter dessus
Plus court que tes bonnes résolutions
Ne cligne pas, ne respire pas
Aussi fugace que ta motivation de janvier
Tu vas rater ça, c'est écrit`),
bon: L(`
Même toi, tu as l'air de ne pas y croire
Un neurone a survécu
Note la date
Le hasard fait bien les choses
Ne prends pas la grosse tête
Correct. Agaçant, mais correct
Ta mère serait presque fière
Qui t'a soufflé ?
Une horloge cassée a raison deux fois par jour
On va vérifier ton historique de recherche
Impressionnant, pour toi
Tout ce savoir inutile sert enfin
Arrête de sourire, c'était facile
Voilà qui compense les autres réponses
Tu peux mourir l'esprit tranquille
La chance des débutants, encore
Ne t'y habitue pas
Tes amis te détestent un peu plus
Bravo. On ne le redira pas
Ça ne change rien à ce qu'on pense de toi
Le talent, ou la triche. On penche pour la triche
Enfin une raison de t'inviter
Garde cette énergie, tu en auras besoin
Ton cerveau a démarré du premier coup
Juste. On est les premiers à en souffrir
Une fulgurance. Une seule
Applaudissements polis
Pas mal. J'ai dit pas mal, pas bien
Quelqu'un a lu un livre
C'est louche, mais on compte les points
Le jury est contrarié
Tu viens de gâcher la réplique que j'avais prévue
Même les miracles ont besoin d'un volontaire`),
faux: L(`
Raté, avec élégance
C'était presque une idée
La confiance, c'est bien. Avoir raison, c'est mieux
On fera comme si tu plaisantais
Ton prof de CM2 pleure quelque part
Bien tenté. Enfin, tenté
L'erreur est humaine, tu l'es beaucoup
Non. Juste non
On a entendu un bruit creux
Il fallait lire la question, aussi
Tes ancêtres ont survécu aux loups pour ça
C'est faux, mais dit avec tellement d'aplomb
Le ridicule ne tue pas, tu en es la preuve
Une réponse courageuse, à une autre question
Ton cerveau est en mode avion
La sélection naturelle prend des notes
Reste comme tu es, on a besoin de contraste
Même au hasard, c'était difficile de faire pire
On ne t'en veut pas. On en parle, c'est tout
Tu étais si près. Non, en fait
Ton GPS intérieur recalcule
Faux, archifaux, magnifiquement faux
On va dire que c'est l'alcool
Et si c'est de l'eau dans ton verre, c'est pire
Le silence aurait été plus digne
Ça restera entre nous et le grand écran
Encore une victoire de l'ignorance
Tu fais monter la moyenne des autres
À ce niveau, c'est de l'art
Quelqu'un devait se dévouer
La vérité est passée loin, très loin
Change de stratégie. Ou d'amis
Un naufrage, mais avec orchestre
On encadrera cette réponse
Ta logique a quitté le groupe
Pas grave, il te reste ton physique. Ah
On garde ça pour ton éloge funèbre`),
rien: L(`
De l'audace, de ne rien dire
Au moins, ce n'est pas faux
Le silence. Très profond
Absence remarquée, comme au lycée
Le néant, on respecte le concept
Tu dormais ou tu réfléchissais ? Même résultat
Allô ? Il y a quelqu'un ?
Même le chat aurait marché sur une touche
Une page blanche, très moderne
Ne rien faire, ton vrai talent
Zéro risque, zéro point, zéro panache
On a cherché ton pouls
Ton droit au silence a été respecté
Le temps passe, toi non
Tu attendais une invitation ?`),
trouve: L(`
Quelqu'un prend des notes
Comme quoi, tout arrive
On n'y croyait plus
Le talent, ou la chance. Surtout la chance
Savourez, c'est rare
Même l'autre équipe est émue
Un miracle de fin d'année
Vous partagez donc un cerveau, et il marche
Ne vous enlacez pas, c'est gênant
La télépathie des désespérés
On se calme, ce n'est qu'un mot
Une équipe soudée par la peur de perdre
L'autre équipe crie déjà au scandale
Trop beau pour être honnête
C'était laid à voir, mais efficace
Votre amitié vaut quelque chose, finalement
Champagne. Non, rangez ça, la partie continue
Un instant de grâce, vite passé
Impeccable. Ça nous agace
Vos chamailleries ont enfin servi`),
rate: L(`
Les mains vides, comme d'habitude
Un silence gêné s'impose
On ne juge pas. Enfin si
L'important, c'est de participer. Paraît-il
Vos ancêtres détournent le regard
C'était pourtant dans le dictionnaire
On gardera ça entre nous
Minute de silence
Une équipe, zéro connexion
Cherchez le coupable, il est parmi vous
L'autre équipe vous remercie
On a vu des divorces mieux coordonnés
Vous vous connaissez depuis longtemps ? Ça ne se voit pas
Même le mot est déçu
Reprenez un verre, ça ne peut pas être pire
C'était long, et pour rien
Un travail d'équipe, dans l'échec aussi
Rejetez la faute sur quelqu'un, vite
Le grand écran a eu mal pour vous
On applaudit l'effort. Non, même pas`),
personne: L(`
Personne. Collectivement, c'est gênant
Zéro. Belle unité dans l'échec
Aucun survivant
L'humanité recule ce soir
Pas une seule. Vous l'avez fait exprès ?
Le vide, comme dans vos têtes
Une hécatombe
Le niveau est au sous-sol, et il creuse
Même le hasard vous a abandonnés`),
juge: L(`
Juge avec honnêteté, si possible
Le pouvoir corrompt. Profite
Sois juste. Ou drôle
Des rêves sont entre tes mains
Oublie tes vieilles rancunes. Ou pas
Pas de pitié, personne n'en aura pour toi
Enfin un peu d'autorité dans ta vie
Le tribunal est ouvert, la mauvaise foi aussi
Les pots-de-vin se règlent en chips
Souviens-toi de qui n'a pas remboursé le resto
Une faute d'orthographe n'est pas un crime. Presque
Tu voulais donner ton avis, c'est le moment
Ton jugement sera jugé
La vengeance se mange tiède
Objection rejetée d'avance
Clémence interdite après minuit
Dis la vérité, toute la vérité, rien que ce qui t'arrange
Tu n'as aucune qualification, vas-y`),
attente: L(`
On attend les juges les plus lents
Quelqu'un réfléchit. C'est nouveau
La justice est lente, surtout ce soir
Patience, le tribunal boit un coup
Certains lisent encore avec le doigt
Ta sentence est rendue, dors tranquille
Les autres délibèrent, ou cherchent leurs lunettes
Mets la pression à tes voisins
On soupçonne une corruption en cours
Le greffier s'est endormi
Tu as jugé vite. Trop vite ?
Profite du calme avant ton humiliation`),
spectateur: L(`
Regarde-les souffrir
Garde tes commentaires pour toi. Ou pas
Prends des notes, ton tour viendra
Souris, ce n'est pas toi
Juger en silence, ton sport favori
Le malheur des autres, en direct
Installe-toi, le naufrage commence
Souhaite-leur bonne chance, sans le penser
Tu peux ricaner, c'est gratuit
Un spectacle déconseillé aux âmes sensibles
Soupire fort, ça déstabilise
Observe ce qu'il ne faut pas faire
Ton équipe compte sur leur échec
Le meilleur siège est le tien
Fais semblant de les encourager
Reste digne, eux ne le seront pas
Du pop-corn aurait été utile
C'est pire que prévu, donc parfait`),
equipier: L(`
C'est ton équipe. Bon courage
Un peu de foi, quelqu'un doit y croire
Vos destins sont liés, hélas
Encourage, même sans conviction
Tes points dépendent de ça. Dommage
Crie n'importe quoi, sur un malentendu
On ne choisit pas sa famille, ni son équipe
Fais marcher ce qui te sert de cerveau
Reste solidaire, tu râleras après
Le talent collectif, c'est surtout collectif
Montre que cette amitié sert à quelque chose
Si ça rate, ce n'est pas ta faute. Si ça marche, si
Regarde bien, il y a peut-être une logique`),
passage: L(`
Le destin t'a choisi. Il manquait de choix
C'est ton heure
Tout le monde te regarde. Aucune pression
Fais-nous rêver, ou au moins rire
Il fallait bien que ça tombe sur quelqu'un
Ton heure de gloire, ou l'inverse
Lève-toi et marche
Ton public t'attend, il est cruel
Montre-leur. Quoi, on ne sait pas
Respire, ce sera vite fini
Ton équipe a peur, et elle a raison
Personne d'autre ne voulait
Les téléphones sont sortis, souris
C'est le moment d'avoir une excuse médicale`),
seul: L(`
Personne. Ambiance
Encore plus vide que ton agenda
Le néant, version festive
Tes amis existent-ils vraiment ?
Une fête, sans la partie gênante des gens
Le buffet est à toi
On entend les bulles du champagne`),
manque: L(`
Il faut être au moins deux. Trouve-toi des amis
Une seule personne au réveillon, on a connu plus gai
Un joueur de plus et on pourra se détester
Jouer contre soi-même, et perdre quand même
Réveille quelqu'un
Même ton ombre a mieux à faire
Le voisin est peut-être libre`),
premier: L(`
Le sommet. Profite, ça ne dure pas
Bravo. Personne n'est content pour toi
La première place ici, c'est toujours ça de pris
Ajoute-le à ton CV, on ne dira rien
Tu as gagné. Et perdu quelques amis
La gloire, version salon
Le trône est à toi, le ménage aussi
On demandera un contrôle antidopage
Ton meilleur souvenir de l'année, et ce n'est que le début
Le pouvoir t'a déjà changé`),
milieu: L(`
Ni honte, ni gloire
La moyenne, ton habitat naturel
Oubliable, mais digne
Personne ne se souviendra de toi, dans le bon sens
Tu as participé, techniquement
L'histoire retiendra les autres
Le ventre mou te va bien
Assez bien pour rêver, pas assez pour frimer
Tu étais là, c'est déjà ça
Une performance tiède, comme le champagne`),
dernier: L(`
L'année prochaine, peut-être
Quelqu'un devait le faire
Tu as gagné la vaisselle
Le fond, au moins, c'est stable
On t'aime quand même. Moins, mais quand même
Tu ne peux que remonter. En théorie
Sans toi, les autres auraient l'air moins doués
Bonne résolution : lire un livre
Une année qui finit comme elle a commencé
Le podium, vu de très loin
Tu portes ce classement sur tes épaules
On ne le dira pas à tes enfants`),
};
