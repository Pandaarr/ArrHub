// ArrHub - configuration de cross-seed (v6), anonymisée
// À copier dans /volume1/docker/cross-seed/config.js, puis redémarrer le container.
// Doc complète de chaque option : https://www.cross-seed.org/docs/basics/options
//
// Les XXXX sont à remplacer. cross-seed partage le réseau de Gluetun avec qBittorrent et
// Prowlarr (stack 2), d'où les adresses en localhost pour eux deux.

"use strict";
module.exports = {
    // laissé vide : cross-seed génère sa clé, que donne `docker exec cross-seed cross-seed api-key`
    // (c'est elle qui va dans la commande « Exécuter à la complétion » de qBittorrent)
    apiKey: undefined,

    // un flux Torznab par indexeur, copié depuis Prowlarr (Indexers > l'indexeur > Copy Torznab URL)
    // garder seulement les trackers où le cross-seed a un sens (les mêmes releases y circulent)
    torznab: [
        "http://localhost:9696/XX/api?apikey=XXXX",
        "http://localhost:9696/XX/api?apikey=XXXX",
    ],

    // pour retrouver les films et séries par leurs identifiants (TMDB, TVDB...) : moins de faux négatifs
    sonarr: ["http://IP_DU_NAS:8989?apikey=XXXX"],
    radarr: ["http://IP_DU_NAS:7878?apikey=XXXX"],

    host: "0.0.0.0",
    port: 2468,
    notificationWebhookUrls: [],

    // qBittorrent, identifiants de sa Web UI
    torrentClients: ["qbittorrent:http://XXXX:XXXX@localhost:8080"],
    // lit les torrents directement dans qBittorrent (pas besoin de dossier de .torrent)
    useClientTorrents: true,

    // secondes de pause entre deux torrents recherchés : ménage les indexeurs
    // (lisez les règles de vos trackers, certains imposent un minimum)
    delay: 30,
    verbose: true,

    // cherche aussi les fichiers de la bibliothèque qui ne sont plus (ou jamais été) dans qBittorrent
    dataDirs: ["/media/Films", "/media/Series"],
    maxDataDepth: 3,

    // les torrents trouvés sont posés en hardlinks : aucun espace disque en plus
    // (même volume que la bibliothèque, voir « Architecture des dossiers » dans le README)
    linkCategory: "cross-seed-link",
    linkDirs: ["/media/Torrents/cross-seed-links"],
    linkType: "hardlink",
    reflinkOrCopy: false,
    flatLinking: false,

    // "partial" trouve aussi les torrents auxquels il manque de petits fichiers (nfo, sample...) ;
    // reprise automatique s'il reste au plus autoResumeMaxDownload (50 Mo) à télécharger,
    // au-delà le torrent reste en pause, à reprendre à la main
    matchMode: "partial",
    skipRecheck: false,
    autoResumeMaxDownload: 52428800,
    ignoreNonRelevantFilesToResume: false,

    torrentDir: null,
    outputDir: null,

    // pas d'épisodes isolés, mais un pack de saison si tous ses épisodes sont là
    includeSingleEpisodes: false,
    includeNonVideos: false,
    seasonFromEpisodes: 1,
    fuzzySizeThreshold: 0.02,

    // ne recherche plus un torrent cherché pour la première fois il y a plus de 2 semaines,
    // et ne refait pas une recherche faite il y a moins de 3 jours
    excludeOlder: "2 weeks",
    excludeRecentSearch: "3 days",

    // ajoute directement les torrents trouvés dans qBittorrent
    action: "inject",
    // ne sert qu'à la commande manuelle `cross-seed inject` (titres non comparés)
    ignoreTitles: true,
    // ajoute « .cross-seed » à la catégorie d'origine pour que Radarr et Sonarr n'importent pas deux fois ;
    // avec les hardlinks (linkDirs), qBittorrent le reçoit en étiquette et linkCategory reste la catégorie
    duplicateCategories: true,

    rssCadence: "30 minutes",
    searchCadence: "1 day",
    snatchTimeout: "120 seconds",
    searchTimeout: "2 minutes",
    searchLimit: 400,
    blockList: [],
};
