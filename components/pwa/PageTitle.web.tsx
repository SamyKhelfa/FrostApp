import Head from "expo-router/head";

// expo-router place un titre vide en tête de page : seul Head le remplace.
export function PageTitle() {
    return (
        <Head>
            <title>Frost</title>
        </Head>
    );
}
