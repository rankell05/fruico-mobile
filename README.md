# ❄️ FRUICO - E-Commerce Full-Stack : REST API & Frontend React
## TD - TP 3 : Build an E-Commerce Backend with Node.js, Express.js, MongoDB, JWT, OAuth2 & Rate Limiting

> **École Nationale Supérieure des Technologies Avancées (ENSTA)**  
> **Spécialité :** SS / IA — Premier Semestre 2026  
> **Module :** WAMD (*Web and Mobile Development*)  
> **Enseignant :** Dr. S. SENHADJI  
> **Étudiante :** `KELLAKH Ranyme`  

---

## 📋 Table des Matières

1. [Informations sur l'Étudiante & le Projet](#1-informations-sur-létudiante--le-projet)
2. [Description de l'Application](#2-description-de-lapplication)
3. [Architecture Globale Full-Stack](#3-architecture-globale-full-stack)
4. [Technologies & Outils Utilisés](#4-technologies--outils-utilisés)
5. [Modèles de Données MongoDB (Mongoose)](#5-modèles-de-données-mongodb-mongoose)
6. [Spécification des Endpoints de l'API REST](#6-spécification-des-endpoints-de-lapi-rest)
7. [Mécanismes d'Authentification & Sécurité](#7-mécanismes-dauthentification--sécurité)
   - [A. Authentification JWT (JSON Web Tokens)](#a-authentification-jwt-json-web-tokens)
   - [B. Authentification OAuth 2.0 (Testing Postman)](#b-authentification-oauth-20-testing-postman)
   - [C. Limitation de Débit (Rate Limiting)](#c-limitation-de-débit-rate-limiting)
8. [Intégration Full-Stack avec le Frontend React](#8-intégration-full-stack-avec-le-frontend-react)
9. [Installation et Démarrage du Projet](#9-installation-et-démarrage-du-projet)
10. [Configuration de l'Environnement et de MongoDB](#10-configuration-de-lenvironnement-et-de-mongodb)
11. [Protocole de Test avec Postman / Thunder Client](#11-protocole-de-test-avec-postman--thunder-client)

---

## 1. Informations sur l'Étudiante & le Projet

- **Nom & Prénom :** `KELLAKH Ranyme`
- **Établissement :** École Nationale Supérieure des Technologies Avancées (ENSTA)
- **Projet :** **FRUICO DZ** (E-Commerce de Fruits Surgelés Premium -18°C)
- **Dépôt GitHub :** Projet complet Backend + Frontend React intégré

---

## 2. Description de l'Application

Dans le **TD–TP 2**, une interface frontend e-commerce réactive a été développée en **React 19** et **Redux Toolkit** pour la boutique **FRUICO**, proposant des fruits surgelés de haute qualité selon le procédé IQF (*Individually Quick Frozen*). Les données étaient jusqu'alors maintenues localement dans un tableau JavaScript.

Pour ce **TD–TP 3**, nous avons conçu, structuré et raccordé l'architecture **Backend complète** basée sur **Node.js**, **Express.js** et **MongoDB (Mongoose)**. L'API REST développée permet :
- La gestion CRUD complète des produits (*Create, Read, Update, Delete*).
- L'enregistrement et la connexion sécurisés des utilisateurs avec hachage de mot de passe **bcrypt**.
- La protection des endpoints sensibles par **tokens JWT** (*Bearer Token*) et **OAuth 2.0**.
- La défense contre les attaques brute-force et le déni de service via **Rate Limiting**.
- La consommation directe et transparente de l'API par l'application frontend React avec gestion des CORS et bascule automatique de secours.

---

## 3. Architecture Globale Full-Stack

```
+-------------------------------------------------------------+
|             React 19 + Redux Toolkit Frontend               |
|      (Product Catalog · Shopping Cart · Auth Modal)        |
+-------------------------------------------------------------+
                             ▲
                             │ HTTP Requests & JSON Responses
                             │ (CORS Enabled: port 5173 -> 5000)
                             ▼
+-------------------------------------------------------------+
|             Node.js + Express.js REST API                   |
|  - Rate Limiter (General 100/15m · Login 5/15m)            |
|  - JWT & OAuth 2.0 Authentication Middleware                |
|  - Express Controllers & REST Routing                       |
|  - Centralized Error Handling                               |
+-------------------------------------------------------------+
                             ▲
                             │ Mongoose ODM (Object Data Modeling)
                             ▼
+-------------------------------------------------------------+
|                 MongoDB / MongoDB Atlas                     |
|           [Product Documents] · [User Documents]            |
+-------------------------------------------------------------+
```

---

## 4. Technologies & Outils Utilisés

| Technologie / Outil | Rôle dans le Projet |
| :--- | :--- |
| **Node.js (v20+)** | Environnement d'exécution JavaScript côté serveur |
| **Express.js (v4.21)** | Framework web minimaliste et robuste pour la construction de l'API REST |
| **MongoDB & Mongoose (v8.9)** | Base de données NoSQL orientée documents et ODM de modélisation des schémas |
| **jsonwebtoken (JWT)** | Création, signature et vérification des jetons d'accès chiffrés |
| **bcryptjs** | Hachage unidirectionnel des mots de passe avec salage (Salt rounds = 10) |
| **express-rate-limit** | Middleware de limitation du taux de requêtes (protection anti brute-force) |
| **CORS** | Configuration de sécurité autorisant les requêtes provenant de l'application React |
| **Dotenv** | Gestion sécurisée des variables d'environnement via fichier `.env` |
| **Morgan** | Journalisation HTTP détaillée dans la console de développement |
| **React 19 & Redux Toolkit** | Application frontend cliente connectée à l'API REST |
| **Postman / Thunder Client** | Suite de tests automatisés et validation des codes HTTP |

---

## 5. Modèles de Données MongoDB (Mongoose)

### A. Modèle `Product` (`backend/src/models/Product.js`)
Représente un fruit ou mélange surgelé disponible dans le catalogue Fruico.

```javascript
{
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, default: 0 },
  category: { type: String, required: true, trim: true },
  categoryName: { type: String, trim: true },
  imageUrl: { type: String, required: true, trim: true },
  stock: { type: Number, required: true, default: 10, min: 0 },
  weight: { type: String, default: '1 kg' },
  packaging: { type: String, default: '1kg' },
  unitPriceDesc: { type: String },
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 0 },
  badge: { type: String },
  badgeType: { type: String },
  origin: { type: String, default: 'Algérie' },
  originCode: { type: String, default: 'dz' },
  isAlgerian: { type: Boolean, default: true },
  temperature: { type: String, default: '-18°C' },
  inStock: { type: Boolean, default: true },
  discountPercent: { type: Number, default: 0 },
  isOrganic: { type: Boolean, default: false },
  nutrition: {
    calories: String,
    vitamineC: String,
    sucre: String,
    fibres: String
  },
  prepTip: { type: String }
}
```

### B. Modèle `User` (`backend/src/models/User.js`)
Représente un client ou un administrateur enregistré sur la plateforme.

```javascript
{
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' }
}
```
> **Règle de sécurité :** Les mots de passe en clair ne sont **jamais stockés**. Ils sont hachés via `bcrypt.hash()` avant insertion, et exclus de toutes les réponses JSON (`toJSON.transform`).

---

## 6. Spécification des Endpoints de l'API REST

Conformément aux exigences du sujet (Section 5), l'API respecte scrupuleusement les principes REST et retourne les codes HTTP appropriés :

### Authentification (`/api/auth`)

| Méthode | Endpoint | Description | Accès | Code Succès | Codes d'Erreur |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Création d'un nouveau compte client | Public | `201 Created` | `400 Bad Request`, `409 Conflict` |
| `POST` | `/api/auth/login` | Authentification et émission du token JWT | Public (limité) | `200 OK` | `400 Bad Request`, `401 Unauthorized`, `429 Too Many Requests` |
| `GET` | `/api/auth/me` | Récupération du profil authentifié | Protégé (JWT/OAuth) | `200 OK` | `401 Unauthorized` |

### Gestion des Produits (`/api/products`)

| Méthode | Endpoint | Description | Accès | Code Succès | Codes d'Erreur |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Récupérer la liste des produits (avec filtres optionnels) | Public | `200 OK` | `500 Internal Error` |
| `GET` | `/api/products/:id` | Récupérer un produit spécifique par ID | Public | `200 OK` | `400 Bad Request`, `404 Not Found` |
| `POST` | `/api/products` | Créer un nouveau produit | Protégé (JWT requis) | `201 Created` | `400 Bad Request`, `401 Unauthorized` |
| `PUT` | `/api/products/:id` | Modifier les données d'un produit | Protégé (JWT requis) | `200 OK` | `400 Bad Request`, `401 Unauthorized`, `404 Not Found` |
| `DELETE` | `/api/products/:id` | Supprimer un produit de la base | Protégé (JWT requis) | `200 OK` | `401 Unauthorized`, `404 Not Found` |

### Test OAuth 2.0 (`/api/oauth`)

| Méthode | Endpoint | Description | Accès | Code Succès |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/oauth/authorize` | Point d'autorisation OAuth 2.0 pour Postman | Public | `200 OK` / `302 Redirect` |
| `POST` | `/api/oauth/token` | Échange de code d'autorisation contre un token d'accès Bearer | Public | `200 OK` |

---

## 7. Mécanismes d'Authentification & Sécurité

### A. Authentification JWT (JSON Web Tokens)
Le workflow d'authentification suit le modèle classique :
1. Le client transmet ses identifiants (`email` et `password`) à `/api/auth/login`.
2. Le serveur vérifie l'existence de l'utilisateur et valide le mot de passe via `bcrypt.compare()`.
3. Un token JWT signé avec la variable d'environnement secrète `JWT_SECRET` est généré (valide 24h).
4. Le client transmet ce jeton dans le header HTTP de chaque requête protégée :
   ```http
   Authorization: Bearer <JWT_TOKEN>
   ```
5. Le middleware `authMiddleware.js` extrait le jeton, le valide avec `jwt.verify()` et autorise la requête. En cas d'absence, d'expiration ou de falsification, une réponse `401 Unauthorized` est retournée.

### B. Authentification OAuth 2.0 (Testing Postman)
Conformément à la **Section 8** du sujet :
- Les endpoints d'autorisation (`/api/oauth/authorize`) et d'échange de token (`/api/oauth/token`) permettent de configurer et tester le flux complet **Authorization Code Flow** directement dans Postman ou Thunder Client.
- Le middleware d'authentification valide aussi bien les tokens JWT natifs que les **Access Tokens Bearer OAuth 2.0**.

### C. Limitation de Débit (Rate Limiting)
Conformément à la **Section 9** du sujet, le module `express-rate-limit` est configuré pour sécuriser l'API :
1. **API Générale (`/api`) :** Maximum de **100 requêtes par tranche de 15 minutes** par IP.
2. **Endpoint de Connexion (`/api/auth/login`) :** Maximum de **5 requêtes par tranche de 15 minutes** par IP pour bloquer les tentatives d'attaques par force brute.
3. Lorsque la limite est atteinte, l'API répond avec le code HTTP **`429 Too Many Requests`** accompagné des en-têtes standards `RateLimit-*` et d'un message explicatif.

---

## 8. Intégration Full-Stack avec le Frontend React

L'intégration complète Frontend ↔ Backend a été réalisée :
1. **Service API (`src/services/api.js`) :** Client HTTP centralisé avec gestion des requêtes, injection automatique du Bearer Token stocké en `localStorage`, et gestion d'erreurs.
2. **Catalogue Réactif (`src/components/ProductCatalog.jsx`) :** Le composant interroge automatiquement l'API `GET /api/products` au chargement. Un badge d'état interactif affiche en temps réel :
   - `🟢 API REST MongoDB (16 fruits)` : lorsque le serveur backend est en ligne.
   - `🟡 Mode Local` : bascule transparente de secours sans blocage de l'interface.
3. **Modal d'Authentification (`src/components/AuthModal.jsx`) :** Accessible depuis l'icône utilisateur de la barre de navigation, elle permet de se connecter (`/api/auth/login`), de créer un compte (`/api/auth/register`), d'afficher son profil et de se déconnecter.
4. **CORS :** Le backend accepte explicitement les origines Vite (`http://localhost:5173`).

---

## 9. Installation et Démarrage du Projet

### Prérequis
- [Node.js](https://nodejs.org/) (version 18 ou supérieure)
- [npm](https://www.npmjs.com/)
- Une instance locale de MongoDB ou un cluster gratuit sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

### Étape 1 : Cloner le dépôt et installer les dépendances

```bash
# 1. Cloner le projet
git clone <URL_DU_DEPOT_GITHUB>
cd fruico

# 2. Installer les dépendances du frontend
npm install

# 3. Installer les dépendances du backend
cd backend
npm install
cd ..
```

### Étape 2 : Lancer le Backend et le Frontend

Vous pouvez démarrer les deux applications facilement :

```bash
# Option A : Depuis la racine du projet
# Démarrer le serveur Backend (Port 5000)
npm run server

# Dans un autre terminal : Démarrer le Frontend React (Port 5173)
npm run dev
```

Ou directement depuis le dossier `backend` :
```bash
cd backend
npm run dev      # Mode développement avec redémarrage automatique nodemon
```

L'application Frontend est disponible sur : **http://localhost:5173**  
L'API REST Backend est disponible sur : **http://localhost:5000**  
Vérification santé de l'API : **http://localhost:5000/api/health**  

---

## 10. Configuration de l'Environnement et de MongoDB

### Important — Sécurité des Identifiants
Conformément aux consignes de sécurité, le fichier `.env` contenant les mots de passe et clés secrètes est **strictement exclu du suivi Git** par `.gitignore`.

Un fichier `.env.example` est fourni à la racine et dans `backend/.env.example` :

```env
# Configuration du serveur
PORT=5000
NODE_ENV=development

# Chaîne de connexion MongoDB (Locale ou Atlas)
# Exemple Local :
MONGODB_URI=mongodb://localhost:27017/fruico_db
# Exemple MongoDB Atlas Cloud :
# MONGODB_URI=mongodb+srv://<utilisateur>:<mot_de_passe>@cluster0.mongodb.net/fruico_db?retryWrites=true&w=majority

# Clé secrète pour signature des jetons JWT
JWT_SECRET=fruico_jwt_secret_key_2026_ensta_wamd_secure_random

# Origine autorisée pour le Frontend React (CORS)
CLIENT_URL=http://localhost:5173
```

Pour démarrer votre propre environnement :
```bash
cp backend/.env.example backend/.env
```

### Peuplement Initial de la Base (Seeding)
Pour injecter automatiquement les **16 fruits surgelés Fruico** et les comptes utilisateurs de démonstration :

```bash
# Depuis la racine
npm run seed

# Ou depuis le dossier backend
cd backend
npm run seed
```

**Comptes de test préconfigurés :**
- Administrateur : `ranyme.kellakh@ensta.dz` / `Password123!`
- Client : `client@fruico.dz` / `Password123!`

---

## 11. Protocole de Test avec Postman / Thunder Client

Une collection Postman complète et son environnement sont fournis dans le dossier `postman/` :
- `postman/Fruico_TP3_API.postman_collection.json`
- `postman/Fruico_Local.postman_environment.json`

### Importation dans Postman :
1. Ouvrez Postman ou l'extension Thunder Client dans VS Code.
2. Cliquez sur **Import** et sélectionnez les 2 fichiers du dossier `postman/`.
3. Activez l'environnement **Fruico Local Environment**.

### Scénarios de Test Inclus et Validés (Section 10 du Sujet) :

1. **Authentification :**
   - `1.1 Register New User` : Inscription d'un nouvel utilisateur ➔ **`201 Created`**
   - `1.2 Register Duplicate Email` : Tentative de doublon ➔ **`409 Conflict`**
   - `1.3 Login Valid Credentials` : Connexion réussie, extraction automatique du JWT ➔ **`200 OK`**
   - `1.4 Login Invalid Credentials` : Mot de passe incorrect ➔ **`401 Unauthorized`**
   - `1.5 Get Current User Profile` : Récupération du profil protégé ➔ **`200 OK`**
   - `1.6 Rate Limit Test (Login)` : Exécution de 6 tentatives rapides ➔ **`429 Too Many Requests`**
2. **Gestion des Produits (CRUD) :**
   - `2.1 Retrieve All Products` : Récupération publique des fruits ➔ **`200 OK`**
   - `2.2 Retrieve Single Product by ID` : Détails d'un fruit ➔ **`200 OK`**
   - `2.3 Create Product with Valid Token` : Création avec Bearer Token ➔ **`201 Created`**
   - `2.4 Update Product with Valid Token` : Mise à jour prix et stock ➔ **`200 OK`**
   - `2.5 Delete Product with Valid Token` : Suppression ➔ **`200 OK`**
3. **Sécurité et Gestion des Erreurs :**
   - `3.1 Protected Request Without Token` : Requête sans en-tête ➔ **`401 Unauthorized`**
   - `3.2 Protected Request With Invalid Token` : Jeton falsifié ➔ **`401 Unauthorized`**
   - `3.3 Get Nonexistent Product ID` : ID introuvable ➔ **`404 Not Found`**
   - `3.4 Create Product Missing Fields` : Corps de requête incomplet ➔ **`400 Bad Request`**
4. **OAuth 2.0 :**
   - `4.1 Obtain OAuth 2.0 Access Token` : Obtention du jeton d'accès ➔ **`200 OK`**
   - `4.2 Protected Request with OAuth Token` : Requête autorisée avec le Bearer OAuth ➔ **`200 OK`**

---

### Récapitulatif des Livrables
- [x] Code source complet du serveur Backend Express.js dans `backend/`.
- [x] Schémas Mongoose `Product` et `User` avec hachage bcrypt.
- [x] Middleware d'authentification JWT et OAuth 2.0.
- [x] Rate Limiting appliqué (100 req / 15 min général, 5 req / 15 min login).
- [x] Intégration Full-Stack avec le Frontend React (services API, modal d'auth, badge live).
- [x] Collection et environnement Postman prêts à tester dans `postman/`.
- [x] Fichiers `.env.example` et règles `.gitignore`.
- [x] Rapport complet et guide d'exécution dans `README.md`.

---

## 12. TD - TP 5 : Application Mobile React Native (`mobile/`)

En continuité des Labs 2–4, l'interface web a été adaptée en **application mobile React Native (Expo)** dans le dossier `mobile/`, tout en **réutilisant exactement le même backend Node.js / Express.js et la même base de données MongoDB** (`backend/`).

### Structure du projet mobile (`mobile/`)
- `mobile/App.js` : Point d'entrée avec `Provider` Redux, `SafeAreaProvider` et hydratation `AsyncStorage`
- `mobile/src/api/` : Client **Axios** (`client.js`) avec détection automatique d'URL (`10.0.2.2:5000` sur émulateur Android, IP LAN sur Expo Go), intercepteur JWT `Bearer`, et services REST (`services.js`)
- `mobile/src/store/` : Slices Redux Toolkit (`authSlice.js`, `productsSlice.js`, `cartSlice.js`, `favoritesSlice.js`)
- `mobile/src/navigation/` : Navigation Bottom Tabs + Stack (`AppNavigator.js`)
- `mobile/src/screens/` : `ProductsScreen.js`, `ProductDetailsScreen.js`, `CartScreen.js`, `CheckoutScreen.js`, `FavoritesScreen.js`, `LoginScreen.js`, `AccountScreen.js`, `AdminProductsScreen.js`
- `mobile/README.md` : Documentation complète dédiée au TD-TP 5

### Lancement rapide (Backend + Mobile)
```bash
# Terminal 1 : Démarrer le backend existant (port 5000)
npm run server

# Terminal 2 : Démarrer l'application mobile Expo
cd mobile
npx expo start
```
