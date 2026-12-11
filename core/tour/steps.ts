export type TourStep = {
    route: string;
    target: string;
    title: string;
    body: string;
};

export const TOUR_STEPS: TourStep[] = [
    {
        route: "/(tabs)",
        target: "shower-card",
        title: "Ta douche du jour",
        body: "Finis ta douche à l'eau froide, puis appuie ici pour valider. Un geste par jour, c'est tout ce que je te demande.",
    },
    {
        route: "/(tabs)/courses",
        target: "course-list",
        title: "Les cours",
        body: "Ce qui se passe dans ton corps, comment respirer, quand s'abstenir. Des modules courts, dans l'ordre ou en piochant.",
    },
    {
        route: "/(tabs)/cold-showers",
        target: "assiduity-grid",
        title: "Ta progression",
        body: "Chaque case est un jour. Tu verras ta régularité se dessiner, et ton ressenti remonter semaine après semaine.",
    },
    {
        route: "/(tabs)/chat",
        target: "community-list",
        title: "Les communautés",
        body: "Rejoins un groupe, raconte tes jours difficiles, lis ceux des autres. Personne ne tient seul très longtemps.",
    },
    {
        route: "/(tabs)/profile",
        target: "profile-avatar",
        title: "Ton profil",
        body: "Ta photo, ton mot de passe, ton abonnement. Et c'est tout — on se revoit sous l'eau froide.",
    },
];
