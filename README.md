# ArrHub
Guide d'installation et recommandations pour un écosystème Plex complet : automatisation et gestion de téléchargements torrents, stable et safe, demandes, nettoyage et supervision. Pensé pour Plex, mais tout fonctionne aussi avec Jellyfin, présent dans la stack 4 à côté de Plex (ou à sa place).

## Sommaire

- [Caractéristiques](#caracteristiques)
  - [Prérequis](#prérequis)
  - [Pourquoi utiliser Portainer ?](#portainer)
- [Les stacks](#les-stacks)
- [Architecture des dossiers requise](#architecture-des-dossiers-requise)
- [Guide d'installation](#guide)
- [Les secrets dans Portainer](#variables)
- [Liste des containers et leurs fonctionnalités](#containers)
- **[Configurations des apps](#configurations)** : Radarr, Sonarr, Lidarr, Seerr, qBittorrent, cross-seed, Cleanuparr, Maintainerr et slskd, anonymisées
- **[Custom formats Radarr / Sonarr](#custom-formats)** : formats prêts à importer, profils, page Qualité et réglages qui vont avec

<a id="caracteristiques"></a>
<h2>Caractéristiques</h2>

Testé sur un Synology DS918+ (DSM 7.1 à 7.3) et sur un serveur Linux. Le guide s'adapte à n'importe quelle configuration capable de faire tourner Docker.<br>
<br>
Depuis la première version, j'ai découpé mon installation en <b>plusieurs stacks</b> plutôt qu'une seule énorme : chacune se met à jour, se redémarre et se dépanne sans toucher aux autres. Ce sont ces stacks, anonymisées, que je partage ici.<br>
<br>
<b>Toutes les app sensibles passent à travers un client VPN, donc avoir un compte chez un fournisseur VPN, de préférence avec redirection de port (Proton VPN ou autre) est requis pour utiliser tout cela.</b>

> [!IMPORTANT]
> Ces outils sont légaux ; ce que vous en faites relève de votre responsabilité et des lois de votre pays. Respectez les règles de vos trackers (partage minimum, limites de recherche…).

### Prérequis

- Un NAS ou serveur capable d'exécuter Docker
- Docker (ou Container Manager sous DSM 7.2+)
- Portainer CE
- Un fournisseur VPN compatible OpenVPN ou WireGuard avec redirection de port (Proton VPN, AirVPN, etc.)
- Un compte Plex (ou équivalent)

<a id="portainer"></a>
<h3><a href="https://docs.portainer.io/start/install-ce" target="_blank">Pourquoi utiliser Portainer ?</a></h3>

Bien qu'il soit tout à fait possible de gérer ces stacks directement avec Docker Compose en ligne de commande, ce guide s'appuie sur **Portainer CE** afin de simplifier l'administration quotidienne.

Portainer fournit une interface web permettant notamment de :

- Déployer des stacks Docker à partir d'un fichier Compose
- Démarrer, arrêter ou redémarrer des conteneurs
- Consulter les logs des applications
- Modifier facilement la configuration d'une stack
- Accéder à un terminal dans les conteneurs
- Gérer les volumes, réseaux et images Docker
- Mettre à jour ou recréer des services sans utiliser le terminal

L'utilisation de Portainer n'est pas obligatoire mais elle facilite grandement la maintenance de l'environnement, en particulier pour les utilisateurs peu familiers avec Docker en ligne de commande.

Dans ce guide, toutes les opérations de déploiement et de gestion des conteneurs seront réalisées depuis l'interface web de Portainer.

## Les stacks

| Stack | Contenu | VPN |
|---|---|---|
| [1-arr-suite](stacks/1-arr-suite.yml) | Radarr, Sonarr, Lidarr, Bazarr | non |
| [2-vpn-video](stacks/2-vpn-video.yml) | Gluetun, qBittorrent, Prowlarr, FlareSolverr, cross-seed | **oui** |
| [3-vpn-audio](stacks/3-vpn-audio.yml) | un second Gluetun, slskd (Soulseek) | **oui** |
| [4-plex-jellyfin](stacks/4-plex-jellyfin.yml) | Plex, Jellyfin | non |
| [5-maintenance](stacks/5-maintenance.yml) | Seerr, Maintainerr, Cleanuparr, Uptime Kuma | non |
| [6-watchtower](stacks/6-watchtower.yml) | Watchtower | non |

Seules les stacks 2 et 3 sortent sur Internet pour télécharger, et elles le font **uniquement** par le VPN : si le tunnel tombe, qBittorrent, les indexeurs et Soulseek n'ont plus de connexion du tout (pas de fuite d'IP). Les autres ne font que piloter, servir ou nettoyer.

Vous n'êtes pas obligés de tout prendre : la 1, la 2 et la 4 suffisent pour un Plex (ou un Jellyfin) automatisé. La 3 ne sert que si vous voulez Soulseek pour la musique, la 5 est du confort.

> [!NOTE]
> **Pourquoi deux connexions VPN ?** Un seul abonnement suffit, mais il faut deux connexions simultanées : une connexion Proton VPN ne redirige qu'un seul port, et qBittorrent comme Soulseek en ont besoin chacun pour être joignables par les autres (sinon on ne télécharge que chez ceux qui ont eux-mêmes un port ouvert). Deux Gluetun, chacun avec sa configuration WireGuard et son port, qu'il reporte tout seul dans son app. Chaque connexion compte dans la limite d'appareils de votre abonnement.

## Architecture des dossiers requise

Pour que les **hardlinks** fonctionnent correctement avec Radarr et Sonarr, le dossier contenant les téléchargements doit impérativement être situé sur le **même volume** que les bibliothèques de médias.

Un hardlink est simplement une seconde référence vers un même fichier sur le disque. Lors de l'import d'un film ou d'une série, Radarr/Sonarr créent alors un lien vers le fichier téléchargé au lieu de le copier.

### Avantages

- Conservation du seeding dans qBittorrent
- Aucune duplication des données
- Import quasi instantané
- Économie d'espace disque
- Réduction des écritures sur les disques

### Exemple d'arborescence

```text
/volume1
│
├── docker
│   ├── gluetun-video
│   ├── gluetun-audio
│   ├── qbittorrent
│   ├── radarr
│   ├── sonarr
│   ├── prowlarr
│   └── ...
│
└── media
    ├── Films
    ├── Series
    ├── Musique
    └── Torrents
        ├── InProgress
        ├── Movies
        ├── TV Shows
        ├── Music
        ├── Books
        └── _torrent-files
```

⚠️ Si les dossiers `Torrents`, `Films` et `Series` sont situés sur des volumes différents, les hardlinks seront impossibles et Radarr/Sonarr effectueront une copie complète des fichiers.

⚠️ Pour maximiser les chances de fonctionnement des hardlinks sous Docker, il est recommandé de monter le dossier parent commun (`/volume1/media`) dans les conteneurs plutôt que de monter séparément les dossiers `Films`, `Series` et `Torrents`.

<br>

> [!TIP]
> **Exemple de montage recommandé dans Radarr, Sonarr, Lidarr, qBittorrent, cross-seed, Plex et Jellyfin :**
> - Host : `/volume1/media`
> - Container : `/media`
>
> Le même chemin des deux côtés, partout : un fichier vu par qBittorrent en `/media/Torrents/Movies/...` doit être vu exactement au même endroit par Radarr.

<br>



<a id="guide"></a>
<h2>Guide</h2>

<ol>
    <li>Créer un dossier partagé "docker", puis, dedans, le dossier "portainer"</li>
    <li>Installer Docker (ou Container Manager dans DSM 7.2) [<a href="https://kb.synology.com/fr-fr/DSM/help/ContainerManager/docker_desc" target="_blank">doc Synology</a>]</li>
    <li>Installer "portainer-ce" dans Docker [<a href="https://mariushosting.com/how-to-install-portainer-on-your-synology-nas/" target="_blank">tuto</a>]</li>
    <li>Créer les dossiers suivant* dans le dossier partagé "docker" :<br>
    bazarr<br>
    cleanuparr<br>
    cross-seed<br>
    <b>gluetun-video</b><br>
    <b>gluetun-audio</b> (si stack 3)<br>
    jellyfin<br>
    lidarr<br>
    maintainerr<br>
    plex<br>
    prowlarr<br>
    qbittorrent<br>
    radarr<br>
    seerr<br>
    slskd (si stack 3)<br>
    sonarr<br>
    uptime-kuma</li>
</ol>

> [!TIP]
> **Plus rapide, en une commande SSH** (sur un Synology : activer SSH dans `Panneau de configuration > Terminal & SNMP`, puis `ssh votre_utilisateur@IP_DU_NAS`). Remplacer `XXXX:XXXX` par votre PUID:PGID, et retirer les dossiers des stacks non désirées :
> ```sh
> cd /volume1/docker && \
> DOSSIERS="bazarr cleanuparr cross-seed gluetun-video gluetun-audio jellyfin lidarr maintainerr/data plex prowlarr qbittorrent radarr seerr slskd sonarr uptime-kuma" && \
> sudo mkdir -p $DOSSIERS && sudo chown -R XXXX:XXXX $DOSSIERS
> ```
> Les sous-dossiers (`plex/config`, `qbittorrent/config`…) seront créés au déploiement des stacks. Seul `maintainerr/data` est créé à l'avance : Maintainerr tourne sous votre utilisateur et ne pourrait pas écrire dans un dossier créé par Docker au nom de root.

<ol start="5">
    <li>Ouvrir l'interface Portainer puis créer une nouvelle stack via `Stacks > Add Stack` en utilisant le Web Editor [<a href=https://docs.portainer.io/user/docker/stacks/add#option-1-web-editor target="_blank">tuto</a>]</li>
    <li>Copier/coller le contenu d'une des stacks du dossier <a href="stacks">stacks</a>, dans l'ordre (1, 2, 3...), une stack Portainer par fichier</li>
    <li>Editer les 'XXXX' (PUID, PGID), le sous-réseau local et les volumes pour que cela fonctionne avec votre systeme</li>
    <li>Pour les stacks 2, 3 et 6 : compléter le fichier <code>.env</code> du même nom (clés VPN, mots de passe, notification) et le charger sous l'éditeur, dans <b>Environment variables</b> : voir <a href="#variables">Les secrets dans Portainer</a></li>
    PS : Pour connaitre le PUID et PGID d'un utilisateur que vous avez créé via l'interface de votre Synology : <a href="https://mariushosting.com/synology-how-to-find-uid-userid-and-gid-groupid/" target="_blank">tuto</a>
    <li>Cliquer sur "Deploy the stack" tout en bas (vous inquiétez pas, c'est éditable à volonté si jamais vous zappez un truc !)</li>
    <li>Recommencer pour les stacks suivantes</li>
    <li>Configurer l'ensemble des images installées avec leurs doc officielles (liens en # commentaire # dans chaque fichier)</li>
</ol>

> [!IMPORTANT]
> **Gluetun et ses containers vont ensemble.** Tout ce qui est branché sur un Gluetun (`network_mode: "service:gluetun-video"`) perd son réseau quand Gluetun est recréé. Si vous mettez Gluetun à jour, redéployez toute sa stack. C'est pour ça que Watchtower se contente de <b>prévenir</b> pour ces containers (label `monitor-only`) au lieu de les mettre à jour tout seul.

<a id="variables"></a>
<h2>Les secrets dans Portainer</h2>

Les clés et mots de passe ne s'écrivent **pas dans les stacks** : ce sont des variables `${...}`, renseignées dans Portainer. On peut ainsi recopier une stack mise à jour, la montrer ou la partager sans jamais exposer ses identifiants. Seules les stacks 2, 3 et 6 en ont, chacune avec son fichier `.env` factice à compléter :

| Stack | Fichier à compléter | Secret | Où le trouver |
|---|---|---|---|
| 2 | [2-vpn-video.env](stacks/2-vpn-video.env) | `WIREGUARD_PRIVATE_KEY_VIDEO` | la ligne `PrivateKey` d'une configuration WireGuard générée chez votre fournisseur VPN, redirection de port activée |
| 3 | [3-vpn-audio.env](stacks/3-vpn-audio.env) | `WIREGUARD_PRIVATE_KEY_AUDIO` | idem, mais **une autre configuration** que celle de la stack 2 (une connexion = une configuration) |
| | | `GLUETUN_AUDIO_API_KEY` | une longue chaîne aléatoire de votre choix (un gestionnaire de mots de passe fait ça très bien) : elle protège l'API de Gluetun que slskd interroge |
| | | `SLSKD_WEB_USERNAME`, `SLSKD_WEB_PASSWORD` | le compte de la Web UI de slskd, à inventer |
| | | `SLSKD_SLSK_USERNAME`, `SLSKD_SLSK_PASSWORD` | votre compte Soulseek |
| 6 | [6-watchtower.env](stacks/6-watchtower.env) | `WATCHTOWER_NOTIFICATION_URL` | l'adresse de notification au format [shoutrrr](https://containrrr.dev/shoutrrr/services/overview/), elle contient le jeton du bot : `telegram://TOKEN@telegram?chats=CHAT_ID` |

**Où les mettre dans Portainer :**

1. `Stacks > Add stack`, coller la stack dans le **Web editor**.
2. Juste en dessous, section **Environment variables** : **Load variables from .env file** et choisir le `.env` complété, ou passer en **Advanced mode** et y coller son contenu (une ligne `NOM=valeur` par secret).
3. **Deploy the stack**.

Pour changer un secret plus tard : `Stacks >` la stack `> Editor`, même section en bas de page, puis **Update the stack**.

> [!WARNING]
> **Ne publiez jamais un `.env` complété** (GitHub, forum, capture d'écran). Gardez-le dans un gestionnaire de mots de passe, ou seulement dans Portainer.

> [!NOTE]
> Ce ne sont pas des « secrets » au sens Docker (ceux-là demandent Docker Swarm) : Portainer garde ces valeurs dans sa base, lisibles par qui administre Portainer ou le serveur. Pour un serveur personnel c'est le bon compromis : l'important est qu'elles ne soient plus dans les fichiers qu'on copie, partage ou publie.

<a id="containers"></a>
<h4>*Liste des containers présents dans les stacks suggérées et leurs fonctionnalités :</h4>

<ul>
    <li><b><a href="https://radarr.video/" target="_blank">Radarr</a></b><br>
    Automatisation et gestion de téléchargement de films</li>
    <li><b><a href="https://sonarr.tv/" target="_blank">Sonarr</a></b><br>
    Automatisation et gestion de téléchargement de séries</li>
    <li><b><a href="https://lidarr.audio/" target="_blank">Lidarr</a></b><br>
    Automatisation et gestion de téléchargement de musique</li>
    <li><b><a href="https://www.bazarr.media/" target="_blank">Bazarr</a></b><br>
    Automatisation et gestion de téléchargement de sous-titres pour films et séries</li>
    <li><b><a href="https://github.com/qdm12/gluetun-wiki" target="_blank">Gluetun</a></b><br>
    Client VPN pour plusieurs fournisseurs VPN, écrit en Go et utilisant OpenVPN ou Wireguard, DNS sur TLS, avec quelques serveurs proxy intégrés. Ici en deux exemplaires, un par port redirigé</li>
    <li><b><a href="https://github.com/linuxserver/docker-qbittorrent" target="_blank">qBittorrent</a></b> <i style="font-size: 12px;">(passe par gluetun)</i><br>
    Client torrent de qualité. Version libtorrent v1 figée, la v2 n'étant pas prise en charge par tous les trackers</li>
    <li><b><a href="https://github.com/prowlarr/prowlarr" target="_blank">Prowlarr</a></b> <i style="font-size: 12px;">(passe par gluetun)</i><br>
    Gestionnaire d'indexeurs/proxy développé à partir de la pile de base populaire *arr .net/reactjs, conçu pour s'intégrer à vos différentes applications PVR. Il prend en charge la gestion aussi bien des trackers Torrent que des indexeurs Usenet, et pousse tout seul les indexeurs dans Radarr, Sonarr et Lidarr</li>
    <li><b><a href="https://github.com/FlareSolverr/FlareSolverr" target="_blank">Flaresolverr</a></b> <i style="font-size: 12px;">(passe par gluetun)</i><br>
    Serveur proxy pour contourner la protection Cloudflare et DDoS-GUARD de certains trackers (la page « Just a moment... »). Il ne fait rien tout seul, il faut le brancher dans Prowlarr :
    <ol>
        <li>Prowlarr > Settings > Indexers > <b>+</b> > <b>FlareSolverr</b></li>
        <li>Host : <code>http://localhost:8191</code> (Prowlarr et FlareSolverr partagent le réseau de Gluetun, d'où le localhost)</li>
        <li>Tags : créer un tag, par exemple <code>flaresolverr</code>, puis Save</li>
        <li>Mettre ce même tag sur chaque indexeur protégé par Cloudflare (Indexers > éditer l'indexeur > Tags)</li>
    </ol>
    ⚠️ Sans tag, FlareSolverr est déclaré mais <b>n'est utilisé par aucun indexeur</b> : Prowlarr ne l'applique qu'aux indexeurs qui partagent son tag. Pas la peine de le mettre partout, chaque passage par FlareSolverr ajoute une dizaine de secondes à la recherche.</li>
    <li><b><a href="https://github.com/cross-seed/cross-seed" target="_blank">Cross-seed</a></b> <i style="font-size: 12px;">(passe par gluetun)</i><br>
    Le « cross-seeding » consiste à télécharger un torrent à partir d'un tracker et à utiliser ces données pour partager des fichiers sur d'autres trackers. Cela permet de limiter au maximum les téléchargements tout en partageant instantanément des fichiers, ce qui en fait un excellent moyen d'améliorer son ratio et de contribuer à la communauté (exemple de configuration ⇢ <a href="configs#cross-seed">configs</a>). Pour qu'il cherche chaque torrent dès la fin de son téléchargement, il faut le prévenir depuis qBittorrent :
    <ol>
        <li>qBittorrent > Options > Téléchargements > <b>Exécuter à la complétion d'un torrent</b></li>
        <li>Commande : <code>curl -XPOST http://127.0.0.1:2468/api/webhook?apikey=XXXX -d "infoHash=%I"</code> (qBittorrent et cross-seed partagent le réseau de Gluetun, d'où le 127.0.0.1)</li>
        <li>Remplacer <code>XXXX</code> par la clé d'API de cross-seed, que donne <code>docker exec cross-seed cross-seed api-key</code></li>
    </ol></li>
    <li><b><a href="https://github.com/slskd/slskd" target="_blank">slskd</a></b> <i style="font-size: 12px;">(passe par gluetun)</i><br>
    Client Soulseek avec interface web, pour compléter les albums ou discographies que Lidarr ne trouve pas en torrent. Il récupère tout seul le port redirigé par son Gluetun</li>
    <li><b><a href="https://www.plex.tv/" target="_blank">Plex</a></b><br>
    Le serveur multimédia, avec transcodage matériel si votre NAS a un iGPU Intel (et un Plex Pass)</li>
    <li><b><a href="https://jellyfin.org/" target="_blank">Jellyfin</a></b><br>
    Le serveur multimédia libre et gratuit, alternative ou complément à Plex sur la même bibliothèque, avec transcodage matériel sans abonnement. Seerr, Radarr, Sonarr, Bazarr et Maintainerr fonctionnent aussi avec lui</li>
    <li><b><a href="https://seerr.dev/" target="_blank">Seerr</a></b><br>
    Outil de gestion des requêtes (les vôtres et celles des utilisateurs de votre Plex) et de découverte de médias conçu pour fonctionner avec Plex, Radarr et Sonarr. Successeur d'Overseerr et de Jellyseerr, réunis en un seul projet</li>
    <li><b><a href="https://github.com/Maintainerr/Maintainerr" target="_blank">Maintainerr</a></b><br>
    Fait le ménage dans la bibliothèque selon vos règles (pas vu depuis X jours, demandé par quelqu'un qui ne l'a jamais regardé, etc.). Les médias concernés passent d'abord par une collection « Dernière chance » visible dans Plex, puis sont supprimés de Radarr/Sonarr au bout du délai choisi</li>
	<li><b><a href="https://github.com/Cleanuparr/Cleanuparr" target="_blank">Cleanuparr</a></b><br>
Outil de maintenance pour l'écosystème *Arr permettant notamment de supprimer automatiquement les torrents ayant atteint certains critères (ratio, temps de seed, état dans Radarr/Sonarr, etc.), d'éviter l'accumulation de téléchargements inutiles et de conserver une bibliothèque propre. En gros, si vous supprimez un média dans Radarr/Sonarr (ou si Maintainerr le fait pour vous), cela va créer un "orphelin" qui n'a pas de hardlink dans votre dossier de téléchargement torrent. Lors du scan de Cleanuparr, ce dernier sera déplacé dans un dossier "unlinked" dans Qbittorrent et sera supprimé physiquement et définitivement à partir du moment où le temps de seed minimum paramétré est atteint.</li>
    <li><b><a href="https://github.com/louislam/uptime-kuma" target="_blank">Uptime Kuma</a></b><br>
    Surveille que tout répond, et vous prévient (Telegram, Discord, mail...) quand quelque chose tombe</li>
    <li><b><a href="https://github.com/nicholas-fedor/watchtower" target="_blank">Watchtower</a></b><br>
    MAJ automatique de toutes les images de vos containers. Le dépôt d'origine (containrrr) est archivé, j'utilise le fork maintenu par nickfedor, mêmes variables et mêmes labels. Les containers marqués 'com.centurylinklabs.watchtower.monitor-only: "true"' sont seulement signalés, pas mis à jour</li>
</ul>

<br>

<a id="configurations"></a>
<h2>Configurations des apps</h2>

Mes réglages de Radarr, Sonarr, Lidarr, Seerr, qBittorrent, cross-seed, Cleanuparr, Maintainerr et slskd, anonymisés, pour partir d'une base qui tourne au lieu d'une page blanche : fichiers de configuration à déposer par une commande SSH, règles Maintainerr à importer en YAML, et le reste à reporter dans l'interface de chaque app.

⇢ [configs](configs)

<a id="custom-formats"></a>
<h2>Custom formats Radarr / Sonarr</h2>

Mini guide pour grab et MAJ ses médias dans la version la plus légère sans rogner sur la qualité, avec des formats personnalisés (prêts à importer), un profil unique dans Radarr et dans Sonarr, la page Qualité et les réglages qui vont avec. Sobre en place, toute la bibliothèque reste en partage via cross-seed, et tout s'ajuste facilement.

⇢ [custom-formats](custom-formats)
