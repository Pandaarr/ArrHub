# Configurations des apps

Mes réglages, anonymisés, pour partir d'une base qui tourne au lieu d'une page blanche. Les valeurs sont les miennes : à ajuster à votre connexion, à vos trackers et à vos envies.

Quand une app se configure par un fichier, une commande SSH le dépose au bon endroit (chemins du guide, `/volume1/docker`). Sinon, c'est à reporter dans son interface.

| App | Comment | Fichiers |
|---|---|---|
| [Radarr, Sonarr et Lidarr](#arr) | dans l'interface (la qualité : [custom-formats](../custom-formats)) | |
| [Seerr](#seerr) | dans l'interface | |
| [cross-seed](#cross-seed) | fichier, commande SSH | [config.js](cross-seed/config.js) |
| [qBittorrent](#qbittorrent) | catégories par fichier, le reste dans l'interface | [categories.json](qbittorrent/categories.json) |
| [Cleanuparr](#cleanuparr) | dans l'interface, liste blanche par fichier | [arr-video-whitelist.txt](cleanuparr/arr-video-whitelist.txt) |
| [Maintainerr](#maintainerr) | import YAML dans l'interface | [films.yml](maintainerr/films.yml), [series.yml](maintainerr/series.yml) |
| [slskd](#slskd) | fichier, commande SSH | [slskd.yml](slskd/slskd.yml) |

> [!NOTE]
> Les commandes supposent que les stacks sont déployées (les dossiers existent) et sont à lancer en SSH sur le serveur. Remplacer `XXXX:XXXX` par votre PUID:PGID.

<a id="arr"></a>

## Radarr, Sonarr et Lidarr

> [!TIP]
> **La qualité a son propre guide** : page Qualité, profils, custom formats, propers et profils de délai sont dans [custom-formats](../custom-formats). Ici, seulement le reste : nommage, hardlinks et client de téléchargement.

Tout se règle dans `Settings`, options avancées affichées (`Show Advanced`).

**Media Management**

| Réglage | Radarr | Sonarr | Lidarr |
|---|---|---|---|
| Rename Movies / Episodes / Tracks | coché | coché | coché |
| Colon Replacement | Replace with Space Dash | Smart Replace | Smart Replace |
| Use Hardlinks instead of Copy | **coché** (voir [hardlinks](../README.md#architecture-des-dossiers-requise)) | **coché** | **coché** |
| Import Extra Files | `srt, sub, nfo` | `srt, sub, nfo` | `.jpg, .jpeg, .sfv, .cue, .log, .nfo` |
| Delete empty folders | coché | coché | coché |
| Unmonitor Deleted Movies / Episodes | coché | décoché | |
| Root Folders | `/media/Films` | `/media/Series` | `/media/Musique` |

**Formats de nommage** (le titre du film en français, la langue et la qualité dans le nom du fichier) :

```text
Radarr  Standard Movie Format    {Movie Title:FR} ({Release Year}) - {MediaInfo AudioLanguages}.{Quality Title}.{MediaInfo AudioCodec}.{MediaInfo VideoCodec}
        Movie Folder Format      {Movie Title:FR} ({Release Year})

Sonarr  Standard Episode Format  {Series.Title}.S{season:00}E{episode:00}.{MediaInfo AudioLanguages}.{Quality Title}.{MediaInfo AudioCodec}.{MediaInfo VideoCodec}
        Series Folder Format     {Series Title}
        Season Folder Format     Season {season:00}

Lidarr  Standard Track Format    ({Release Year}) {Album Title} {(Album Disambiguation)} [{Album Type}]/{Artist Name} - {Album Title} - {track:00} - {Track Title}
        Multi Disc Track Format  ({Release Year}) {Album Title} {(Album Disambiguation)} [{Album Type}]/{Artist Name} - {Album Title} - {medium:0}{track:00} - {Track Title}
        Artist Folder Format     {Artist CleanNameThe}
```

**Download Clients** : qBittorrent, hôte `IP_DU_NAS`, port `8080` (publié par Gluetun), identifiants de sa Web UI.

| Réglage | Radarr | Sonarr | Lidarr |
|---|---|---|---|
| Category | `Movies` | `TV Shows` | `Music` |
| Remove Completed | **décoché** : c'est Cleanuparr qui retire les torrents, une fois le partage fini | décoché | décoché |
| Remove Failed Downloads | coché | coché | coché |

Les catégories sont celles de [qBittorrent](#qbittorrent) : chacune range ses téléchargements dans son dossier de `/media/Torrents`.

> [!NOTE]
> **Soulseek dans Lidarr (option)** : le plugin [Tubifarry](https://github.com/TypNull/Tubifarry) ajoute slskd comme client de téléchargement, pour que Lidarr cherche aussi sur Soulseek ce qu'il ne trouve pas en torrent. Sans lui, slskd s'utilise à la main depuis sa Web UI.

<a id="seerr"></a>

## Seerr

Tout se règle dans son interface (`Paramètres`). Libellés de l'interface en français.

**Général**

| Réglage | Valeur |
|---|---|
| Pays de streaming | France |
| Autoriser les demandes partielles de séries | coché (on peut demander une seule saison) |
| Masquer les éléments bloqués | coché |

**Utilisateurs**

| Réglage | Valeur |
|---|---|
| Permissions par défaut | Demander, Valider automatiquement, Voir les demandes, Voir les ajouts récents |
| Limite globale de demandes de films | 10 tous les 7 jours |
| Limite globale de demandes de séries | 4 tous les 7 jours |

Avec « Valider automatiquement », une demande part tout de suite dans Radarr ou Sonarr, sans attendre votre accord : la limite de demandes sert de garde-fou.

**Services**, un serveur Radarr et un serveur Sonarr, chacun « Serveur par défaut » :

| Réglage | Radarr | Sonarr |
|---|---|---|
| Profil de qualité | HD-1080p (voir [custom-formats](../custom-formats)) | HD-1080p |
| Dossier racine | `/media/Films` | `/media/Series` |
| Disponibilité minimale | Publié | |
| Dossiers de saison | | coché |
| Surveiller les nouvelles saisons | | Toutes |
| Activer les analyses | coché | coché |
| Tager les demandes | coché | coché |

« Tager les demandes » ajoute dans Radarr et Sonarr une étiquette avec l'identifiant et le nom de celui qui a demandé : on sait qui a demandé quoi.

**Règles de contournement** (`Paramètres > Services`) : une demande du genre Familial part avec le profil **Kids-FR 1080p**, dans Radarr comme dans Sonarr (Familial ou Kids pour les séries).

<a id="cross-seed"></a>

## cross-seed

```sh
sudo curl -fsSL -o /volume1/docker/cross-seed/config.js https://raw.githubusercontent.com/Pandaarr/ArrHub/main/configs/cross-seed/config.js && \
sudo chown XXXX:XXXX /volume1/docker/cross-seed/config.js
```

Remplacer ensuite les `XXXX` du fichier (flux Torznab de Prowlarr, clés de Radarr et Sonarr, identifiants de qBittorrent) avec l'éditeur de texte du NAS, puis `sudo docker restart cross-seed`. Chaque réglage est commenté dans le fichier.

Ne pas oublier côté qBittorrent la commande qui prévient cross-seed à la fin de chaque téléchargement : voir l'entrée cross-seed du [README](../README.md#containers).

<a id="qbittorrent"></a>

## qBittorrent

**Les catégories** (chacune avec son dossier, celles de cross-seed et de Cleanuparr sans dossier propre). qBittorrent ne lit ce fichier qu'au démarrage, d'où l'arrêt et la relance :

```sh
sudo docker stop qbittorrent && \
sudo curl -fsSL -o /volume1/docker/qbittorrent/config/qBittorrent/categories.json https://raw.githubusercontent.com/Pandaarr/ArrHub/main/configs/qbittorrent/categories.json && \
sudo chown XXXX:XXXX /volume1/docker/qbittorrent/config/qBittorrent/categories.json && \
sudo docker start qbittorrent
```

**Le reste, dans Options** (le fichier `qBittorrent.conf` contient aussi le mot de passe de la Web UI : je ne le partage pas, et le remplacer en entier n'est pas une bonne idée) :

| Onglet | Réglage | Valeur |
|---|---|---|
| Téléchargements | Mode de gestion de torrent par défaut | **Automatique** (c'est la catégorie qui décide du dossier) |
| | Répertoire de destination par défaut | `/media/Torrents` |
| | Conserver les torrents incomplets sous | `/media/Torrents/InProgress` |
| | Copier les fichiers .torrent des téléchargements terminés sous | `/media/Torrents/_torrent-files` |
| | Exécuter un programme externe > Exécuter à la complétion d'un torrent | la commande de cross-seed |
| Connexion | Utiliser la redirection de port sur mon routeur via UPnP/NAT-PMP | **décoché** (le port vient de Gluetun) |
| | Nombre maximum global de connexions / par torrent | 8000 / 80 |
| | Nombre maximal global d'emplacements d'envoi / par torrent | 100 / 8 |
| Vitesse | Limites de vitesse globales | Envoi 10000 Kio/s, Téléchargement 40000 Kio/s |
| | Limites de vitesse alternatives, avec « Planifier l'utilisation de limites de vitesse alternatives » de 3 h à 19 h | Envoi 50000 Kio/s, Téléchargement 100000 Kio/s (les limites globales, plus basses, gardent la connexion libre en soirée) |
| BitTorrent | Activer le DHT, l'échange de pairs (PeX) et la recherche de clients locaux | cochés (sans effet sur les trackers privés, qui les bloquent d'eux-mêmes) |
| | File d'attente des torrents : nombre maximum de téléchargements actifs | 20, le reste illimité |
| | Ne pas compter les torrents lents dans ces limites | coché |
| | Limites de partage | **aucune** : c'est Cleanuparr qui décide quand un torrent part |
| Avancées | Interface réseau | **tun0** : qBittorrent ne parle que par le tunnel VPN, une sécurité de plus que celle de Gluetun |

Les libellés sont ceux de la Web UI en français (qBittorrent 5.2).
Les limites de vitesse sont à adapter à votre connexion.

<a id="cleanuparr"></a>

## Cleanuparr

Tout se règle dans son interface (il garde sa configuration dans sa base). La liste blanche des fichiers acceptés, elle, est un fichier :

```sh
sudo curl -fsSL -o /volume1/docker/cleanuparr/arr-video-whitelist.txt https://raw.githubusercontent.com/Pandaarr/ArrHub/main/configs/cleanuparr/arr-video-whitelist.txt && \
sudo chown XXXX:XXXX /volume1/docker/cleanuparr/arr-video-whitelist.txt
```

**Général** : ignorer la catégorie `Music` (Lidarr et Soulseek ont leurs propres règles).

**Queue Cleaner**, toutes les 5 minutes :
- import échoué : 3 avertissements avant suppression, torrents privés ignorés, sauf le message `recently aired` (un épisode tout juste diffusé finit par s'importer) ;
- métadonnées qui ne se téléchargent pas : 5 avertissements ;
- torrent bloqué, **publics seulement** : 3 avertissements, remis à zéro dès qu'il avance de 10 Mo. Les règles équivalentes pour les privés existent mais sont désactivées : sur un tracker privé, supprimer un torrent bloqué peut coûter du ratio.

**Malware Blocker**, toutes les 4 heures, pour Radarr et Sonarr : liste **blanche** `/config/arr-video-whitelist.txt`. Un torrent qui contient autre chose que de la vidéo et des sous-titres (`.exe`, `.lnk`, `.zip`…) est écarté.

**Download Cleaner**, toutes les 30 minutes :
- **torrents orphelins** (unlinked) : dans les catégories `Movies`, `TV Shows` et `cross-seed-link`, un torrent qui n'a plus de hardlink dans la bibliothèque (film supprimé, remplacé par une meilleure version…) passe dans la catégorie `cleanuparr-unlinked`. **Ignored Root Directories** : `/media/Torrents/Movies`, `/media/Torrents/TV Shows` et `/media/Torrents/cross-seed-links`. Un film supprimé de Radarr garde des hardlinks posés par cross-seed : sans cette exclusion, il ne serait jamais vu comme orphelin ;
- **règles de partage** sur `cleanuparr-unlinked`, fichiers supprimés avec le torrent. Le ratio est désactivé (`-1`) : c'est donc le **Max Seed Time** qui décide, le Min Seed Time ne jouant qu'une fois un ratio atteint.

| Règle | Trackers (Tracker Patterns) | Supprimé après |
|---|---|---|
| Par défaut | tous | 96 h de partage |
| Tracker exigeant (priorité 1) | un tracker privé qui impose 9 jours de partage, reconnu par son adresse | 218 h de partage |

Ajoutez une règle par tracker qui a ses propres exigences de partage : c'est ce qui évite les avertissements pour « hit and run ».

<a id="maintainerr"></a>

## Maintainerr

Les règles s'importent dans son interface : créer une règle (bibliothèque Films ou Séries), puis **Importer** et téléverser [films.yml](maintainerr/films.yml) ou [series.yml](maintainerr/series.yml). Le fichier remplace les règles du formulaire.

Remplacer `utilisateur1` et `utilisateur2` par les comptes dont les demandes ne sont jamais supprimées (les vôtres, par exemple). Réglages du groupe : supprimer **15 jours** après l'entrée dans la collection, collection visible sur l'accueil de Plex.

**Films** : un film demandé dans Seerr part quand
- il a été vu par celui qui l'a demandé et téléchargé il y a plus de **20 jours**,
- ou il a été téléchargé il y a plus de **40 jours**, vu ou non ;

et dans les deux cas : pas demandé par les comptes protégés, vu moins de 8 fois, et pas d'un genre que je garde.

> [!NOTE]
> **Mes goûts sont dans ces règles, à adapter aux vôtres :**
> - la **science-fiction** et l'**horreur**, je les garde : un film de ces genres ne part jamais...
> - ... **sauf si c'est un Marvel**. Je n'aime pas Marvel : science-fiction ou pas, il suit les mêmes règles que les autres films 😄
> - l'**animation** et les films **familiaux** ne partent jamais non plus (ce sont ceux des enfants).
>
> Pour changer de goûts, modifier les listes de genres et de studios dans le fichier avant l'import, ou dans le formulaire de Maintainerr après. Les genres sont ceux de Plex, dans la langue de votre bibliothèque (ici en français : `Science-Fiction`, `Horreur`, `Animation`, `Familial`).

**Séries**, uniquement terminées et demandées dans Seerr, plus regardées depuis 15 jours et pas demandées par les comptes protégés. Une série part quand
- son dernier épisode vu remonte à plus de **40 jours**,
- ou personne n'en a vu un seul épisode et le dernier a été ajouté il y a plus de **40 jours**,
- ou celui qui l'a demandée a vu tous les épisodes.

<a id="slskd"></a>

## slskd

```sh
sudo curl -fsSL -o /volume1/docker/slskd/slskd.yml https://raw.githubusercontent.com/Pandaarr/ArrHub/main/configs/slskd/slskd.yml && \
sudo chown XXXX:XXXX /volume1/docker/slskd/slskd.yml && \
sudo docker restart slskd
```

Le reste (comptes, dossiers, VPN) est déjà dans les variables de la stack 3. Ce fichier ne règle que le partage : 10 envois simultanés à 5 Mo/s au total, 4 par personne, et ceux qui ne partagent rien passent en dernier, au ralenti.
