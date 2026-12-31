# ❄️ FRUICO Mobile — E-Commerce React Native App (TD - TP 5)

> **Institution:** Higher National School of Advanced Technologies (ENSTA)  
> **Program:** SS / IA — First Semester 2026  
> **Module:** WAMD (*Web and Mobile Development*)  
> **Instructor:** Dr. S. SENHADJI  
> **Student Name:** `ENSTA WAMD Student`

---

## 📱 Application Description

**FRUICO Mobile** is the React Native (Expo) mobile version of the **FRUICO** frozen fruits e-commerce platform (`-18°C` IQF cold chain).  
In accordance with **TD - TP 5**, this mobile application **reuses the exact existing Node.js / Express.js REST API and MongoDB database** built in previous labs—without creating a new backend or database—while adapting the entire frontend experience into native mobile screens.

---

## 🛠️ Technologies Used

| Technology | Role |
| :--- | :--- |
| **React Native & Expo (SDK 58)** | Cross-platform mobile application framework |
| **JavaScript (ES6+)** | Application & business logic |
| **React Navigation** | Bottom Tabs & Native Stack screen navigation |
| **Redux Toolkit & React-Redux** | Global state management (Auth, Products, Cart, Favorites) |
| **Axios** | HTTP client with JWT Bearer interceptor & error normalization |
| **AsyncStorage** | Persistent local storage for JWT tokens, cart & favorites |
| **Expo Vector Icons (`@expo/vector-icons`)** | Native mobile iconography (`Ionicons`) |
| **Node.js / Express.js / MongoDB** | Existing backend REST API & database (reused untouched) |

---

## 🔌 API Used (Existing Backend)

The mobile app connects directly to the existing REST API running on port `5000` (`/api`):

- **Health Check:** `GET /api/health`
- **Authentication (JWT):**
  - `POST /api/auth/register` — Register a new user and store the JWT token
  - `POST /api/auth/login` — Authenticate user and obtain a JWT token (Rate-limited: 5 attempts / 15 min)
  - `GET /api/auth/me` — Verify active session (`Authorization: Bearer <token>`)
- **Products:**
  - `GET /api/products` — Retrieve full product catalog from MongoDB (with search/filter support)
  - `GET /api/products/:id` — Retrieve single product details
  - `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` — Protected JWT admin operations
- **Orders:**
  - `POST /api/orders` — Persist customer checkout order in MongoDB
  - `GET /api/orders` — Retrieve recent orders

---

## ✨ Main Features

1. **Dynamic Product Catalog (`ProductsScreen`)**
   - Fetches products dynamically from MongoDB via `GET /api/products`
   - Live backend status indicator (`API Live` / `Hors ligne`)
   - Search bar, category chips (`Tous`, `Fruits Rouges`, `Exotiques`, `Verger DZ`, `Smoothies`), multi-criteria filters (origin, packaging `500g`/`1kg`, organic, promo), sorting, and pull-to-refresh
2. **Product Details (`ProductDetailsScreen`)**
   - Synchronized via `GET /api/products/:id`
   - Displays `-18°C` cold-chain guarantee, origin, stock count, pricing & discounts, nutrition grid, preparation tip, favorite toggle, and quantity selector
3. **Shopping Cart & Algerian Checkout (`CartScreen` & `CheckoutScreen`)**
   - Persistent cart with quantity steppers, free shipping progress bar (`5 000 DZD`), and promo codes (`ENSTA2026`, `FRUICO10`)
   - Checkout form with Algerian Wilaya selector (14 wilayas with fees & delivery delay) submitting `POST /api/orders` to MongoDB
4. **JWT Authentication & Protected Requests (`LoginScreen`, `AccountScreen`, `AdminProductsScreen`)**
   - Registration & login with JWT persistence in `AsyncStorage`
   - Automatic `Authorization: Bearer <token>` header injection via Axios interceptors
   - Session verification via `GET /api/auth/me` and protected Admin Stock CRUD (`POST/PUT/DELETE /api/products`)
5. **Loading & Error Handling**
   - Dedicated loading indicators (`ActivityIndicator`), network timeout detection, HTTP `429` rate-limit handling, and retry actions
6. **Additional Features**
   - **Favorites Tab (`FavoritesScreen`)** with persistent wishlist
   - **Order History & Configurable API Base URL** in `AccountScreen` for seamless testing on both Android Emulator (`10.0.2.2:5000/api`) and physical devices via Expo Go (`<LAN_IP>:5000/api`)

---

## 🚀 Instructions for Running the Application

### 1. Start the Existing Backend API (Terminal 1)

From the project root directory:

```bash
npm run server
```

Verify the backend is running at `http://localhost:5000/api/health`.

### 2. Start the React Native Expo App (Terminal 2)

```bash
cd mobile
npm install
npx expo start
```

### 3. Run on Emulator or Physical Smartphone

- **Android Emulator:** Press `a` in the Expo CLI terminal. The app automatically uses `http://10.0.2.2:5000/api` to reach the host backend.
- **Physical Smartphone (Expo Go):** Ensure your phone and PC are on the same Wi-Fi network and scan the QR code with **Expo Go**. The app automatically resolves your machine's LAN IP (`http://<YOUR_PC_IP>:5000/api`), and you can also adjust/test the URL from the **Connexion / Compte** tab.

---

## 📸 Screenshots Checklist (Deliverables)

- Product list (`ProductsScreen`)
- Product details (`ProductDetailsScreen`)
- Additional features (`CartScreen`, `CheckoutScreen`, `LoginScreen`, `AccountScreen`, `FavoritesScreen`)
