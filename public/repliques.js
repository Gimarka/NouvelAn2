// Répliques du grand écran, tirées au hasard. Une par ligne, pas de point final. Ajoute ou retire librement
const L = t => t.trim().split('\n');
export default {
qcm: L(`
Quatre réponses dont une bonne. Un pigeon dressé s'en sort à 40 %
Les bonnes réponses ont été vérifiées par quelqu'un qui n'est plus parmi nous
Trois réponses mentent. Comme dans toutes les familles
Aucun animal n'a été consulté pour ce QCM
En cas de doute, pensez à la mort, ça relativise
Le hasard a déjà fait des enfants, il peut bien faire un quiz
Le losange n'a jamais tué personne. Le carré, on enquête
Ce jeu est remboursé à 15 % par la mutuelle`),
compte: L(`
Un inventaire, mais avec l'angoisse d'un inventaire
Comptez vite, les objets ont une famille qui les attend
C'est exactement comme compter les convives après un feu d'artifice
Le nombre exact a été confié à un notaire
Chaque objet a été élevé en plein air
Il y en avait un de plus hier. On n'en parle pas
Ce jeu a été conçu par un mouton insomniaque
Compter, c'est aimer. Enfin, c'est surtout compter`),
devine: L(`
Tournez le dos à l'écran, comme on tourne le dos à ses rêves
Un mot à la fois, comme au téléphone avec son père
Le mot est juste derrière vous. C'est aussi le début d'un film d'horreur
Parlez comme un télégramme de guerre
C'est de la spéléologie, mais dans la tête d'un ami
Imaginez que chaque mot coûte un organe
Une épreuve inspirée des dîners où plus personne ne s'aime`),
quiz: L(`
Le savoir ne sert à rien face à la mer, mais ici ça rapporte
Répondez au clavier. L'orthographe est entre vous et votre conscience
Vos amis corrigent. Aucun n'a été formé pour
Tout ce que vous avez retenu à la place du nom des gens
Toute réponse pourra être lue à vos obsèques
Le jury se compose de personnes qui ont mangé trop de fromage
On cherche des réponses. Pas la vérité, juste des réponses`),
mime: L(`
Le mime est mort en 2007. On a gardé le corps
Ni parole ni bruit. Comme un otage, mais avec des amis
Un art millénaire que personne n'avait réclamé
Pensez à vous échauffer, la dignité se froisse vite
Vos voisins d'en face vont adorer
Le mur invisible n'a jamais fait gagner personne
Chaque geste sera interprété, puis raconté`),
culture: L(`
Tout ce que vous lisiez au dos des paquets de céréales
Des connaissances solides, posées sur du sable
Votre cerveau a gardé ça au lieu du code de la carte bleue
Le savoir prend la poussière, on va souffler dessus
Ces informations ne vous sauveront pas en forêt
Sponsorisé par une encyclopédie laissée dans une cave humide
Ici commence la partie la plus utile de votre abonnement Internet`),
film: L(`
Résumés écrits par un oncle qui s'est endormi au bout de dix minutes
Tout est vrai, et c'est bien le problème
Ces films ont coûté des millions. Ces résumés, un yaourt
Le réalisateur a vu le résumé. Il élève des chèvres maintenant
Les faits, rien que les faits, dans le mauvais ordre moral
Si vous reconnaissez votre propre vie, consultez`),
image: L(`
C'est net dans nos cœurs
Photo prise par un fantôme qui avait froid
L'image arrive par bateau, soyez patients
Vu par une mouche, c'est déjà très clair
Une preuve recevable dans certains pays
Même l'image ne sait pas encore ce qu'elle est
Comme une échographie, mais avec moins d'enjeux`),
special: L(`
Une question taillée sur mesure, comme un cercueil
Les autres ont le droit d'essayer, c'est même assez beau
Avantage évident. La pression aussi
Une vie entière menait à cette question
En cas d'erreur, il faudra rendre le diplôme
Tout le monde regarde la même personne. Voilà, c'est ça l'ambiance
Le karma a un prénom ce soir
Si ça rate, on en reparlera chaque année
Une question d'expert, posée par des amateurs
Les autres peuvent prier, ou inventer`),
avant: L(`
Respirez par le nez, si vous l'avez toujours
La question arrive, elle s'est garée loin
Quelque part, un hibou connaît déjà la réponse
On a perdu un stagiaire en écrivant celle-ci
Celle-ci a été validée par un médium
Pensez à cligner des yeux de temps en temps
Il est encore temps de vivre à la campagne
Cette question a fait pleurer un notaire
Tout va bien se passer. C'est ce qu'on avait dit au dernier groupe
Vous n'êtes pas seuls. Il y a aussi quelque chose dans le placard
Hydratez-vous, la cire coule
La prochaine est tiède au milieu
Un silence. Puis un autre, plus petit
On nous signale un lama dans la cage d'escalier
Cette question vous survivra
La réponse est en chacun de vous. Surtout chez l'un d'entre vous
Écrite un mardi, ça se sent
Gardez les bras à l'intérieur du canapé
Aucune loi n'interdit de réussir celle-là
Le fromage aussi se demande ce qu'il fait là
Prochain arrêt, la question
On a failli mettre une question sur les huîtres. Failli
Votre horoscope avait prévenu, page 12
Elle a l'air gentille, comme tous les suspects
La question suivante cherche une famille aimante
Pendant ce temps, vos plantes meurent
C'est sans danger pour l'homme et le petit bétail
Il reste de la place dans la cave
Personne ne sait qui a écrit celle-ci. L'écriture est très ancienne
Toute ressemblance avec une vraie soirée serait fortuite
On ralentit, il y a un sanglier
Le temps passe, et il ne dit même pas bonjour
Une minute de votre vie que vous ne reverrez pas
La question a demandé un avocat
Tenez-vous droits, elle sent la peur
Quelqu'un ici a laissé le four allumé
Ceci n'est pas une secte. Les toges sont facultatives
Celle-ci se mange froide
Le chauffage écoute
Une pensée pour ceux qui dorment déjà
Elle a été relue par un cheval, il n'a rien trouvé à redire
Tout le monde a pris ses gouttes ?
Le canapé en a vu d'autres
Attention à la marche entre vous et la réponse
On vous doit la vérité. Ce sera pour une autre fois
Cette question a été trouvée dans une forêt, encore chaude
Un ange passe, il cherche les toilettes
Le numéro d'urgence est au dos de la télécommande
Fermez les yeux et imaginez un phoque. Voilà, c'est tout
Elle est courte, contrairement à l'hiver
Le précédent propriétaire de cette question n'a pas souffert
On avait promis de ne plus jamais poser celle-ci
Il fait nuit depuis très longtemps
La suite a été filmée sans trucage
C'est bientôt fini. Pas le jeu, le reste
Vos mains sont déjà sur les lieux
Le mystère s'épaissit, ajoutez un peu d'eau
On vous observe avec beaucoup de tendresse
Celle-ci contient des traces de fruits à coque
Elle a dormi au frais, elle est prête
Les experts sont formels, ils portent des cravates
Ne la regardez pas dans les yeux`),
bref: L(`
Ce sera bref, comme la vie d'un éphémère anxieux
Ils passent, ils saluent, ils disparaissent
Ouvrez les yeux, puis ouvrez-les plus
Ça ne durera pas. Rien ne dure, mais ça encore moins
Même les objets ont hâte que ça se termine
Une apparition, sans le côté religieux
Ils n'ont pas répété, soyez indulgents
C'est plus court qu'un enterrement sous la pluie`),
estime: L(`
Ils sont partis, il ne reste que votre parole
Interrogez vos souvenirs, séparément
Écrivez un nombre, puis vivez avec
Les objets vont bien, ils sont à la campagne
La police aussi demande toujours combien ils étaient
Fiez-vous à votre instinct, il a survécu à la préhistoire
Un nombre entier, on n'a pas retrouvé les morceaux`),
equipes: L(`
Le hasard a choisi, les réclamations sont à déposer dans un puits
Regardez bien ces visages, ce sont vos nouveaux témoins
Les couples séparés garderont la maison en alternance
Une équipe formée comme une avalanche
C'est officiel, vos organes sont désormais compatibles
Deux équipes, un seul fromage
Aucune de ces alliances n'est reconnue par l'État`),
passage: L(`
La lumière au bout du tunnel, c'est le grand écran
Le conseil des anciens a parlé
On gardera une place au chaud, au cas où
Vos affaires seront rendues à la famille
Une grande carrière commence souvent par un malentendu
On ne revient jamais tout à fait pareil
Avancez calmement, comme vers un buffet
Tout ce que vous ferez sera mal interprété
C'est votre tour, les étoiles étaient bourrées
Le tapis rouge est au pressing
On raconte que certains ont survécu
Une ovation silencieuse, très silencieuse`),
trouve: L(`
Une performance validée par trois druides
Les experts parlent déjà d'un petit miracle rural
On a senti passer quelque chose. Peut-être un courant d'air
Vous pouvez reprendre une activité normale
C'était beau comme un car scolaire au soleil
Gravez ça quelque part, mais pas sur le mur
Un moment de grâce, garanti deux ans pièces et main-d'œuvre
Vos ancêtres hochent la tête, lentement
On va pouvoir libérer les otages
La science n'explique pas tout, et surtout pas ça
Offrez-vous un radis
Ce sera dans le journal, entre un loto et un décès
La salle est debout. Non, c'est un portemanteau
Une complicité digne de deux loutres`),
rate: L(`
Rien. Un beau rien, bien lisse
On enterrera ça dans le jardin, avec le reste
Le silence qui suit est offert par la maison
Ce passage n'a jamais existé, nous sommes d'accord
On a appelé un prêtre, il est coincé dans les bouchons
Même la plante verte a détourné la tête
Le mot est reparti dans la forêt
C'était courageux, comme un pique-nique sur l'autoroute
On retiendra surtout les bruits de respiration
Une œuvre difficile, que le public comprendra dans cent ans
L'enquête conclura à un accident
Zéro, mais avec un certain sens du décor
Ça ira mieux demain. Statistiquement, un jour`),
personne: L(`
Personne. Même le canapé avait une piste
Zéro. On va prévenir les familles
Unanimité, mais dans le mauvais sens
Une belle cohésion de groupe, au fond du ravin
On coupera cette partie au montage
La réponse vous passe le bonjour, de très loin
Aucun survivant, mais de très belles tenues
Le néant, avec vue sur le néant
Vous venez de découvrir une nouvelle couleur d'échec
Quelque part, un manuel scolaire s'est refermé tout seul`),
juge: L(`
Le tribunal siège en chaussettes
Tout le monde est juge, c'est comme ça que Rome a brûlé
Une demi-vérité vaut un demi-point. Une vie entière, on ne sait pas
La clémence est au frigo, derrière les cornichons
Jugez comme si vous alliez croiser cette personne au petit-déjeuner
La balance de la justice affiche deux kilos de trop
Le verdict sera irrévocable, comme un tatouage de vacances
On ne condamne plus personne au bûcher. C'est mal isolé ici
Aucun pot-de-vin en dessous de six huîtres
Soyez justes, le plombier de l'immeuble vous regarde
Le doute profite à l'accusé, la mayonnaise aussi
Rendez la justice, il faut la ramener avant minuit
Le greffe est tenu par une oie
Avez-vous un lien de parenté avec cette réponse ?`),
seul: L(`
Personne. On entend le parquet penser
Salle vide. Le buffet commence à se faire des idées
Pour l'instant, c'est une veillée funèbre
Il n'y a que vous et le ronronnement du frigo
Même les fantômes avaient autre chose
La soirée de l'année, selon une chaise`),
fin: L(`
Le notaire a validé, on peut pleurer
Les corps seront rendus demain matin
Merci à tous, surtout à ceux qui sont encore conscients
Une année s'achève, et certaines réputations aussi
Les perdants ont droit à une couverture de survie
Personne n'a vraiment gagné, sauf la personne tout en haut
Un classement que vos petits-enfants refuseront de croire
La vaisselle sera attribuée par ordre décroissant de dignité
Ces points n'ont cours dans aucun pays
On se retrouve dans un an, pour ceux qui restent`),
};
