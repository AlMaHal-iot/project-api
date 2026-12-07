# API NestJS — guide de développement

Ce dossier contient l’API du projet. Elle est développée avec [NestJS](https://docs.nestjs.com/), TypeScript, PostgreSQL et [Drizzle ORM](https://orm.drizzle.team/).

Le développement local se fait uniquement avec Docker : il n’est pas nécessaire d’installer Node.js, pnpm ou PostgreSQL sur votre ordinateur.

## Prérequis

Installez seulement :

- [Docker Desktop](https://www.docker.com/products/docker-desktop/), démarré avant de lancer le projet ;
- Git, pour récupérer le dépôt.

Les commandes Docker ci-dessous doivent être exécutées depuis la racine du dépôt, c’est-à-dire le dossier qui contient `docker-compose.dev.yml`.

## Démarrer le projet

### 1. Préparer le fichier d’environnement

Le fichier `api/.env` est utilisé notamment par Drizzle Studio. S’il n’existe pas encore, copiez le modèle :

```powershell
Copy-Item api/.env.example api/.env
```

Pour le développement Docker, la connexion réellement utilisée par l’API est configurée dans Compose. Elle pointe vers le service PostgreSQL `db` (et non vers `localhost`).

### 2. Construire et lancer les conteneurs

```powershell
docker compose -f docker-compose.dev.yml up --build
```

Cette commande démarre :

- PostgreSQL sur `localhost:5432` ;
- l’API NestJS sur `http://localhost:3000` ;
- le rechargement automatique lorsque les fichiers du dossier `api` changent.

La première construction peut prendre quelques minutes. Les fois suivantes, Docker réutilise son cache.

Pour lancer les conteneurs en arrière-plan :

```powershell
docker compose -f docker-compose.dev.yml up --build -d
```

Pour arrêter les conteneurs :

```powershell
docker compose -f docker-compose.dev.yml down
```

## Vérifier que l’API fonctionne

Dans un navigateur, ouvrez [http://localhost:3000](http://localhost:3000).

Vous pouvez aussi utiliser PowerShell :

```powershell
Invoke-RestMethod http://localhost:3000
Invoke-RestMethod http://localhost:3000/users
```

L’endpoint `/` renvoie actuellement `Hello World!`. L’endpoint `/users` lit les utilisateurs dans PostgreSQL.

## Commandes utiles

Toutes les commandes applicatives s’exécutent dans le conteneur `api`. Il n’est donc pas nécessaire d’utiliser `pnpm` directement sur la machine hôte.

### Voir les logs

```powershell
docker compose -f docker-compose.dev.yml logs -f api
docker compose -f docker-compose.dev.yml logs -f db
```

### Exécuter une commande pnpm

```powershell
docker compose -f docker-compose.dev.yml exec api pnpm run lint
docker compose -f docker-compose.dev.yml exec api pnpm run test
docker compose -f docker-compose.dev.yml exec api pnpm run test:e2e
```

Si les conteneurs ne sont pas déjà démarrés, utilisez `run --rm` :

```powershell
docker compose -f docker-compose.dev.yml run --rm api pnpm run build
```

### Formater le code

```powershell
docker compose -f docker-compose.dev.yml exec api pnpm run format
```

Après modification des fichiers TypeScript, NestJS recharge normalement l’application automatiquement. Si ce n’est pas le cas, relancez le service :

```powershell
docker compose -f docker-compose.dev.yml restart api
```

## Base de données et Drizzle

La base PostgreSQL de développement est persistée dans le volume Docker `pgdata_dev`. Elle est accessible depuis l’API avec :

```text
postgresql://devuser:devpassword@db:5432/m-projet-db
```

Dans le code, le schéma est défini dans `api/src/database/schema/index.ts`.

### Créer ou appliquer les changements de schéma

Après avoir modifié le schéma Drizzle, générez une migration :

```powershell
docker compose -f docker-compose.dev.yml exec api pnpm run db:generate
```

Puis appliquez les migrations :

```powershell
docker compose -f docker-compose.dev.yml exec api pnpm run db:migrate
```

Pour synchroniser directement le schéma avec la base de développement, sans générer de migration :

```powershell
docker compose -f docker-compose.dev.yml exec api pnpm run db:push
```

Utilisez plutôt les migrations pour un changement qui doit être conservé et partagé avec l’équipe.

### Ouvrir Drizzle Studio

Lancez le profil `tools` :

```powershell
docker compose -f docker-compose.dev.yml --profile tools up drizzle-studio
```

Puis ouvrez [http://localhost:4983](http://localhost:4983). Pour arrêter Studio, utilisez `Ctrl+C` ou :

```powershell
docker compose -f docker-compose.dev.yml --profile tools down
```

## Organisation du code

```text
api/
├── src/
│   ├── main.ts                  # Démarrage de l’application
│   ├── app.module.ts            # Module principal et connexion Drizzle
│   ├── app.controller.ts        # Routes HTTP actuelles
│   └── database/schema/index.ts  # Tables PostgreSQL
├── test/                         # Tests end-to-end
├── Dockerfile.dev                # Image Docker de développement
└── package.json                  # Scripts exécutés dans le conteneur
```

Pour ajouter une fonctionnalité NestJS, créez généralement un module, un contrôleur et un service dans `src/`. Un contrôleur expose les routes HTTP ; un service contient la logique métier ; le schéma Drizzle décrit les tables et leurs relations.

## Tests

Les tests unitaires et end-to-end sont exécutables depuis Docker :

```powershell
docker compose -f docker-compose.dev.yml run --rm api pnpm run test
docker compose -f docker-compose.dev.yml run --rm api pnpm run test:e2e
docker compose -f docker-compose.dev.yml run --rm api pnpm run test:cov
```

## Problèmes fréquents

### `localhost` ne fonctionne pas dans `DATABASE_URL`

Depuis le conteneur API, PostgreSQL se nomme `db`. Utilisez l’URL interne configurée par Compose ; `localhost` désignerait le conteneur API lui-même.

### Le port 3000 ou 5432 est déjà utilisé

Arrêtez le programme qui utilise le port, ou modifiez le port à gauche des deux-points dans `docker-compose.dev.yml`. Par exemple, `3001:3000` rend l’API accessible sur `http://localhost:3001`.

### Les changements de fichiers ne sont pas détectés

Le Compose de développement active déjà le polling, ce qui aide particulièrement avec Docker Desktop sous Windows et macOS. Redémarrez au besoin :

```powershell
docker compose -f docker-compose.dev.yml restart api
```

### Repartir avec une base vide

Cette opération supprime les données locales de PostgreSQL. Vérifiez que vous n’avez rien à conserver avant de l’exécuter :

```powershell
docker compose -f docker-compose.dev.yml down -v
docker compose -f docker-compose.dev.yml up --build
```

## Liens utiles

- [Documentation NestJS](https://docs.nestjs.com/)
- [Documentation Docker Compose](https://docs.docker.com/compose/)
- [Documentation Drizzle](https://orm.drizzle.team/docs/overview)
- [Documentation PostgreSQL](https://www.postgresql.org/docs/)
