# Custom formats Radarr / Sonarr
Mini guide pour grab et MAJ ses médias dans la version la plus légère **sans rogner sur la qualité acceptable**, avec des formats personnalisés et un profil unique dans Radarr et dans Sonarr. À ajuster pour la qualité souhaitée.<br>
<br>
L'idée en une phrase : c'est le **débit minimum** (page Qualité) qui garantit qu'un fichier est regardable, et le **score** (formats personnalisés) qui choisit, au-dessus de ce plancher, la bonne langue et le bon codec. La taille brute ne sert presque plus à rien, et je vous explique pourquoi plus bas.<br>
<br>

> [!NOTE]
> **L'esprit du profil : sobre en place, pas au rabais.** Il vise la version la plus légère qui reste agréable à regarder, dans la bonne langue. Et comme téléchargements et bibliothèque partagent les mêmes fichiers (hardlinks), **toute votre bibliothèque reste en partage automatiquement**, sur plusieurs trackers grâce à cross-seed, sans aucun espace disque en plus. Quand un fichier est remplacé par une meilleure version, Cleanuparr s'occupe de l'ancien torrent une fois le temps de seed minimum atteint.

> [!TIP]
> **Tout s'ajuste en quelques clics, selon votre place et vos exigences :**
> - **Plus de qualité :** monter le Min de la page Qualité, et baisser les bonus de taille (`Max 3 / 4 / 6 Go` dans Radarr, `Episode ≤ N` dans Sonarr).
> - **Encore plus léger :** abaisser le Max de la page Qualité, ou donner plus de poids aux bonus de taille. Le Min reste le plancher (voir plus bas pourquoi « Max 2 Go » est à 0).
> - **La 4K :** le profil Ultra-HD est fourni. **Le Remux :** ajouter la qualité Remux au groupe du profil, en sachant que les fichiers seront bien plus lourds.
> - **Une autre préférence de langue :** changer les scores de MULTi, VOF, FR et VOST. C'est leur écart qui décide (le profil Kids-FR en est un exemple).

## Sommaire

- [Importer les formats et éditer les profils](#importer)
- [1. La page Qualité : le vrai garde-fou](#qualite)
- [2. Radarr](#radarr) : [custom formats](#radarr-formats) · [profils HD-1080p, Kids-FR, Ultra-HD](#radarr-profils)
- [3. Sonarr](#sonarr) : [custom formats](#sonarr-formats) · [profils et packs de saison](#sonarr-profils)
- [4. Profils de release](#release)
- [5. Les petits réglages qui vont avec](#reglages)

<a id="importer"></a>

1. Pour importer les **custom formats** (les fichiers `.json` des dossiers [radarr](radarr) et [sonarr](sonarr)), se référer aux **TRaSH Guides** suivant :<br>
<b>Radarr :</b> <a href="https://trash-guides.info/Radarr/Radarr-import-custom-formats/" target="_blank">Créer</a> | <a href="https://trash-guides.info/Radarr/Radarr-how-to-update-custom-formats/" target="_blank">Mettre à jour</a><br>
<b>Sonarr :</b> <a href="https://trash-guides.info/Sonarr/sonarr-import-custom-formats/" target="_blank">Créer</a> | <a href="https://trash-guides.info/Sonarr/sonarr-how-to-update-custom-formats/" target="_blank">Mettre à jour</a>

2. Pour éditer les **profils**, se référer aux **TRaSH Guides** suivant :
[Radarr profil](https://trash-guides.info/Radarr/radarr-setup-quality-profiles/)
[Sonarr profil](https://trash-guides.info/Sonarr/sonarr-setup-quality-profiles/)
<br>
<br>

<a id="qualite"></a>

## 1. La page Qualité : le vrai garde-fou

`Settings > Quality`. Chaque qualité a trois curseurs : **Min**, **Préféré** et **Max**.

> [!WARNING]
> Ces valeurs sont en **Mo par minute de film**, PAS en Mbit/s. J'avais mis 2,5 en Préféré en pensant « 2,5 Mbit/s »... ce qui fait en réalité ~330 kb/s. Repère : **1 Mo/min ≈ 140 kb/s**, et ≈ 0,126 Go pour un film de 2 h.

Comme c'est rapporté à la durée, c'est le seul réglage qui sait qu'un film de 3 h en 2 Go est maigre alors qu'un film d'1 h 30 en 2 Go est très bien.

**Radarr**

| Qualités | Min | Préféré | Max | Pour un film de 2 h |
|---|---|---|---|---|
| 720p (HDTV, WEBDL, WEBRip, Bluray) | 8,6 | 11,4 | 63,6 | 1200 kb/s · 1600 kb/s · 8 Go max |
| 1080p (HDTV, WEBDL, WEBRip, Bluray) | 14,3 | 17,9 | 159 | 2000 kb/s · 2500 kb/s · 20 Go max |
| 2160p (HDTV, WEBDL, WEBRip, Bluray) | 35,8 | 71,5 | 238 | 5000 kb/s · 10000 kb/s · 30 Go max |

**Sonarr** : mêmes Préféré et Max, mais un Min plus bas (720p **4,3**, 1080p **10,7**, soit 600 et 1500 kb/s). Un épisode qui n'existe qu'en version légère ne serait sinon plus téléchargé du tout, et il manquerait dans la saison. L'animation est d'ailleurs très propre à ce débit.

Le **Min** refuse net tout ce qui est en dessous. Le **Préféré** ne départage qu'à score égal, en tout dernier (après les seeders), donc il joue peu. Le **Max** coupe les fichiers démesurés.

> [!IMPORTANT]
> Le Min ne s'applique qu'aux **nouvelles** releases : un fichier déjà présent, même à 500 kb/s, n'est jamais disqualifié. Pour remplacer les vieux fichiers trop maigres, il faut une recherche (et un barème qui ne les protège pas, voir plus bas).

<a id="radarr"></a>

## 2. Radarr

<a id="radarr-formats"></a>

### Custom Formats

**[DV (WEBDL)](radarr/dv-webdl.json)**<br>
Pour exclure les médias qui indiquent uniquement DV (Dolby Vision), non compatible avec mon matériel ou celui des personnes avec qui je partage ma bibliothèque.<br>
<br>
**[DV + HDR](radarr/dv-plus-hdr.json)**<br>
Le jumeau du précédent : reconnaît le Dolby Vision qui a une base HDR10, lue par tout matériel assez récent. Laissé à 0, ça évite d'exclure trop de sources.<br>
<br>
**[HDR](radarr/hdr.json)**<br>
Reconnaît HDR, HDR10, HDR10+ (mais pas « HDRip » ni « SDR »), pour préférer le HDR en 4K.<br>
<br>
**[FR](radarr/fr.json)**<br>
Afin de reconnaître si un média est uniquement avec une piste son française (true french, etc..)<br>
<br>
**[FRQ](radarr/frq.json)**<br>
Piste son en québecois, tabarnak ! À -20 et pas -100 : un MULTi.VFQ (VO + doublage québécois) doit rester téléchargeable, juste moins bien classé qu'un MULTi VFF.<br>
<br>
**[VOF](radarr/vof.json)**<br>
Un film français dans sa langue d'origine : piste française ET langue d'origine du film, sans MULTi. Sans lui, un film français ne fait jamais le score d'un MULTi et Radarr le cherche en boucle (voire le remplace par un « MULTi » avec un doublage anglais).<br>
<br>
**[MULTi](radarr/multi.json)**<br>
Reconnaître les vraies releases MULTi<br>
<br>
**[VOST](radarr/vost.json)**<br>
Pour reconnaître les releases uniquement en VOSTFR<br>
<br>
**[x265](radarr/x265.json)**<br>
Préférer le x265 / HEVC : à qualité égale, nettement plus léger.<br>
<br>
**[x264](radarr/x264.json)**<br>
Reconnaît le x264 / AVC. Laissé à 0 chez moi, c'est le x265 qui prend le bonus.<br>
<br>
**[Max 2 Go](radarr/max-2-go.json)**, **[Max 3 Go](radarr/max-3-go.json)**, **[Max 4 Go](radarr/max-4-go.json)**, **[Max 6 Go](radarr/max-6-go.json)**<br>
Orienter vers des releases de moins de 3, 4 ou 6 Go. Les bonus se cumulent (un fichier de 2,5 Go prend Max 3 + Max 4 + Max 6).<br>
<br>
**[Plus de 20 Go](radarr/plus-de-20-go.json)**<br>
Plafond fixe : le Max de la page Qualité dépend de la durée (20 Go pour 2 h, mais 30 Go pour 3 h), celui-là non.<br>

<a id="radarr-profils"></a>

### Profils

**HD-1080p** : les quatre qualités 1080p (HDTV, WEBDL, WEBRip, Bluray) **dans un seul groupe**, pour que ce soit le score qui décide et pas le type de source.

| Format | Score |
|---|---|
| MULTi | 30 |
| VOF | 30 |
| Max 3 Go | 30 |
| Max 4 Go | 20 |
| VOST | 15 |
| x265 | 10 |
| Max 6 Go | 10 |
| FR | 0 |
| Max 2 Go | **0** |
| FRQ | -20 |
| DV (WEBDL) | -10000 |
| Plus de 20 Go | -10000 |
| **Score minimum** | 5 |
| **Seuil de mise à niveau** | **90** |

Un MULTi ou une VOF de 3 Go ou moins atteint 90 (100 en x265) : Radarr arrête alors de chercher mieux.

> [!NOTE]
> **Pourquoi « Max 2 Go » à 0 alors qu'il était mon meilleur bonus ?** Parce qu'un bonus de taille récompense le fichier le plus petit, quelle que soit la durée du film, et qu'un fichier déjà présent garde ses bonus. Résultat chez moi : un film de 2 h 20 en 0,5 Go (moins de 500 kb/s !) était jugé MEILLEUR qu'un MULTi de 3 Go, et Radarr ne le remplaçait jamais. Avec Max 2 Go à 0, un petit fichier n'est plus favorisé, c'est le Min de la page Qualité qui écarte les fichiers trop maigres, et à score égal c'est le Préféré qui départage.

**Kids-FR 1080p** : un second profil pour la bibliothèque des enfants, où on favorise la **VF** : ils ne lisent pas (encore) les sous-titres, une VO ne leur sert à rien. Les dessins animés se compressent très bien, donc on y garde aussi le bonus aux fichiers légers.

| Format | Score |
|---|---|
| Max 2 Go | **40** |
| FR | **30** (la VF passe devant) |
| Max 3 Go | 30 |
| MULTi | 20 |
| Max 4 Go | 20 |
| VOST | 15 |
| Max 6 Go | 10 |
| FRQ | -20 |
| DV (WEBDL) | -10000 |
| Plus de 20 Go | -10000 |
| **Score minimum** | 0 |
| **Seuil de mise à niveau** | **120** |

Une VF de 2 Go ou moins fait 130 et atteint le seuil, un MULTi au mieux 120.

**Ultra-HD** : mêmes formats de langue, plus le HDR.

| Format | Score |
|---|---|
| MULTi / VOF | 30 |
| VOST | 15 |
| HDR | 10 |
| Max 2 / 3 / 4 / 6 Go | 0 (en 4K ils favorisaient le plus petit fichier) |
| FRQ | -20 |
| DV (WEBDL) | -10000 |
| **Seuil de mise à niveau** | **40** (un 4K MULTi ou VOF en HDR) |

<a id="sonarr"></a>

## 3. Sonarr

<a id="sonarr-formats"></a>

### Custom Formats

**[DV (WEBDL)](sonarr/dv-webdl.json)**, **[DV + HDR](sonarr/dv-plus-hdr.json)**, **[HDR](sonarr/hdr.json)**, **[FR](sonarr/fr.json)**, **[VOF](sonarr/vof.json)**, **[MULTi](sonarr/multi.json)**, **[VOST](sonarr/vost.json)**, **[x265](sonarr/x265.json)**, **[x264](sonarr/x264.json)**<br>
Les mêmes que dans Radarr.<br>
<br>
**[FRQ](sonarr/frq.json)**<br>
Piste son en québecois, je refais pas 2 fois la même blague câlisse de descriptif<br>
<br>
**[Muet](sonarr/muet.json)**<br>
Pour les séries sans dialogues : une release « muet » / « silent » n'a pas de piste française et serait sinon refusée.<br>
<br>
**[Pack MULTi](sonarr/pack-multi.json)** et **[Pack VOF](sonarr/pack-vof.json)**<br>
Un pack de saison en MULTi ou en VOF. Ce sont eux qui font qu'en fin de saison, le pack remplace tous les épisodes pris un par un (voir plus bas).<br>
<br>
**[Episode ≤ 600 Mo](sonarr/episode-max-600-mo.json)**, **[≤ 800 Mo](sonarr/episode-max-800-mo.json)**, **[≤ 1 Go](sonarr/episode-max-1-go.json)**, **[≤ 2 Go](sonarr/episode-max-2-go.json)**<br>
Orienter vers des épisodes légers. Petits bonus seulement : ils départagent deux releases de même langue, sans jamais faire préférer une VF à un MULTi.<br>
<br>
**[Light](sonarr/light.json)**, **[Season Pack ≤ 3](sonarr/season-pack-max-3-go.json)** / **[6](sonarr/season-pack-max-6-go.json)** / **[9](sonarr/season-pack-max-9-go.json)** / **[12](sonarr/season-pack-max-12-go.json)** / **[15 Go](sonarr/season-pack-max-15-go.json)**, **[Season Pack > 15 Go](sonarr/season-pack-plus-de-15-go.json)**<br>
Mon ancienne logique, gardée à 0 : les packs de saison par tranche de taille. Ça ne marche pas, pour une raison expliquée juste en dessous.<br>

<a id="sonarr-profils"></a>

### Profils

**HD-1080p** : WEBDL, WEBRip et Bluray 1080p **dans un seul groupe** (HDTV à part, en dessous), et **pas de Remux** : la qualité passe avant le score, un Remux autorisé remplacerait tout par des fichiers de 5 à 10 Go par épisode.

| Format | Score |
|---|---|
| Pack MULTi | 50 |
| Pack VOF | 50 |
| MULTi | 30 |
| VOF | 30 |
| VOST | 10 |
| x265 | 10 |
| Episode ≤ 2 Go | 10 |
| Episode ≤ 600 Mo | 3 |
| Episode ≤ 800 Mo | 2 |
| Episode ≤ 1 Go | 1 |
| FR | 0 |
| Season Pack (toutes tranches), Light, x264 | 0 |
| FRQ | -20 |
| DV (WEBDL) | -10000 |
| **Score minimum** | 0 |
| **Seuil de mise à niveau** | **90** |

Les bonus « Episode » se **cumulent**, et ne concernent que les épisodes seuls (pas les packs) :

| Taille de l'épisode | Bonus total |
|---|---|
| 600 Mo ou moins | 16 (10 + 1 + 2 + 3) |
| 600 à 800 Mo | 13 (10 + 1 + 2) |
| 800 Mo à 1 Go | 11 (10 + 1) |
| 1 à 2 Go | 10 |
| plus de 2 Go | 0 |

Le +10 sous 2 Go écarte les épisodes démesurés. Les petits bonus (+1 à +3) départagent deux épisodes de même langue en faveur du plus léger, sans jamais faire préférer une VF à un MULTi (écart de 30). Et le Min de la page Qualité empêche de descendre sous le débit acceptable.

**Ultra-HD** : même logique, groupe WEBRip / WEBDL / Bluray 2160p, MULTi / VOF 30, VOST 10, FRQ -20, HDR 10 (le HDR y joue le rôle du x265), Pack MULTi / VOF 50, seuil 90.

> [!NOTE]
> **Le pack de fin de saison remplace tout.** Une série en cours arrive épisode par épisode, en MULTi, en VOSTFR, en VF selon ce qui sort. Quand la saison est finie, le pack MULTi arrive, et c'est lui que je veux, pour avoir une saison uniforme. Deux règles de Sonarr à connaître :
> - il refuse un pack dès qu'**un seul** épisode de la saison atteint déjà le seuil ;
> - le pack doit faire un score **strictement supérieur** à chaque épisode en place.
>
> D'où ce barème : un épisode seul plafonne à 56 et n'atteint jamais le seuil, un pack MULTi ou VOF x265 fait 90 et l'atteint. Un pack x264 (80) remplace les épisodes, puis sera lui-même remplacé par un pack x265.

> [!WARNING]
> **Sonarr ne connaît pas la taille d'un pack déjà importé**, seulement celle de chaque fichier épisode. Pour lui, un épisode issu d'un pack de 12 Go pèse 1,2 Go, donc « ≤ 3 Go » : un barème par taille de pack ne fait JAMAIS remplacer un pack par un pack plus léger (l'ancien a toujours l'air plus petit). C'est pour ça que mes « Season Pack ≤ N Go » sont à 0. Un pack ne se remplace automatiquement que s'il est mieux noté sur autre chose (x264 → x265, VOSTFR → MULTi) ; un pack x265 plus léger se prend à la main.

<a id="release"></a>

## 4. Profils de release (Radarr et Sonarr)

`Settings > Profiles > Release Profiles`.

Profil sans tag (s'applique à tout) :

- **Doit contenir** : `/\b(multi|vostfr|vost|subfr|french|fr|truefrench|vff|vfi|vof)\b/i` (dans Sonarr, ajouter un second terme `/\b(muet|silent)\b/i`)
- **Ne doit pas contenir** :
  - `/\b(xvid|divx|avi|wma|fastsub|fansub|av1)\b/i`
  - `/^(?!.*\bhdr).*\b(dv|dovi|dolby[ ._-]?vision)\b/i` : le Dolby Vision est refusé **sauf** si le titre mentionne aussi du HDR (hybride DV + HDR10, lisible partout)

Et un second profil pour les équipes que vous ne voulez plus voir : **Ne doit pas contenir** `/\b(equipe1|equipe2)\b/i`.

<a id="reglages"></a>

## 5. Les petits réglages qui vont avec

- **Propers et Repacks** (`Settings > Media Management`, options avancées) : **Do Not Prefer**. Avec « Do Not Upgrade », Radarr refusait toute release normale face à un fichier marqué REPACK, quel que soit son score. Chez moi, 54 films étaient bloqués comme ça, et leur passage en Do Not Prefer a libéré **146 Go** en une recherche.
- **Profils de délai** (`Settings > Profiles > Delay Profiles`) : cocher le contournement « si le score dépasse » et le mettre au seuil (90) : une release idéale part tout de suite au lieu d'attendre le délai.
- **Sonarr, titre d'épisode requis** (`Settings > Media Management`) : **Pour les sorties de saison en bloc**. Sur « Toujours », un épisode tout juste sorti dont le titre est encore « TBA » attend avant d'être importé.

Les autres réglages de Radarr et Sonarr (nommage, hardlinks, client de téléchargement) sont dans [configs](../configs#arr).

Have fun !
