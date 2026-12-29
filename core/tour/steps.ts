export type TourStep = {
    route: string;
    screen: string;

    // Sans cible, Maxime se place au centre et salue.
    target?: string;
    title: string;
    body: string;
    cta?: string;
};

const HOME = "/(tabs)";
const COURSES = "/(tabs)/courses";
const SHOWERS = "/(tabs)/cold-showers";
const CHAT = "/(tabs)/chat";
const PROFILE = "/(tabs)/profile";

// {prenom} est remplace par le prenom de l utilisateur.

export const TOUR_STEPS: TourStep[] = [
    {
        route: HOME,
        screen: "BIENVENUE",
        title: "Salut {prenom}, moi c'est Maxime !",
        body: "Le froid fait peur à tout le monde au début. Viens, je te montre comment l'app va t'aider à l'apprivoiser.",
        cta: "ON Y VA",
    },
    {
        route: HOME,
        screen: "ACCUEIL",
        target: "shower-card",
        title: "Ta série de jours froids",
        body: "Chaque douche froide la fait grandir. Cette carte t'emmène directement valider celle du jour.",
    },
    {
        route: HOME,
        screen: "ACCUEIL",
        target: "home-bell",
        title: "La cloche",
        body: "Tes notifications t'attendent ici. Une pastille rouge apparaît dès qu'il y a du nouveau.",
    },
    {
        route: HOME,
        screen: "À TOI",
        target: "tab-courses",
        title: "Envie de comprendre le froid ?",
        body: "Appuie sur le livre, je t'emmène voir les cours.",
    },
    {
        route: COURSES,
        screen: "COURS",
        target: "course-card",
        title: "Apprends avant de plonger",
        body: "Ouvre un cours pour découvrir ses chapitres et ses modules. Avance à ton rythme, une vidéo à la fois.",
    },
    {
        route: COURSES,
        screen: "À TOI",
        target: "tab-cold-showers",
        title: "Prêt à passer sous l'eau ?",
        body: "Appuie sur le flocon. C'est là que tout se joue.",
    },
    {
        route: SHOWERS,
        screen: "DOUCHES",
        target: "shower-log",
        title: "Valide ta douche ici",
        body: "Tu as tenu sous l'eau froide ? Enregistre ta journée et note ton ressenti. Quelques secondes suffisent.",
    },
    {
        route: SHOWERS,
        screen: "DOUCHES",
        target: "assiduity-grid",
        title: "Regarde le chemin parcouru",
        body: "Une case pour chaque jour. Remplis la grille et vois ta régularité prendre forme.",
    },
    {
        route: SHOWERS,
        screen: "À TOI",
        target: "tab-chat",
        title: "Seul, c'est dur. Ensemble, c'est mieux.",
        body: "Appuie sur les bulles pour rencontrer les autres Givrés.",
    },
    {
        route: CHAT,
        screen: "MESSAGES",
        target: "community-card",
        title: "Trouve ta bande",
        body: "Rejoins une communauté, puis ouvre-la pour discuter. Raconte tes victoires et tes matins difficiles.",
    },
    {
        route: CHAT,
        screen: "MESSAGES",
        target: "community-new",
        title: "Ou crée la tienne",
        body: "Le bouton + ouvre une nouvelle communauté. Embarque tes amis, ta famille ou tes collègues.",
    },
    {
        route: CHAT,
        screen: "À TOI",
        target: "tab-profile",
        title: "Il ne manque plus que toi",
        body: "Appuie ici pour voir ton profil.",
    },
    {
        route: PROFILE,
        screen: "PROFIL",
        target: "profile-avatar",
        title: "Montre-nous ta tête de Givré",
        body: "Ajoute ta photo ici. Tes infos et ton abonnement sont juste en dessous.",
    },
    {
        route: PROFILE,
        screen: "PROFIL",
        target: "profile-replay",
        title: "Envie de revoir la visite ?",
        body: "Appuie sur «\u00a0Revoir la visite guidée\u00a0» quand tu veux. Je referai le tour avec toi.",
    },
    {
        route: HOME,
        screen: "C'EST PARTI",
        title: "À toi de jouer, {prenom} !",
        body: "Tu connais le chemin. Il ne reste plus qu'à tourner le robinet du bon côté. On se retrouve sous l'eau froide !",
        cta: "JE ME LANCE",
    },
];
