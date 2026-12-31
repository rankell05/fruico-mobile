# ❄️ FRUICO REST API (Backend - TD-TP 3)
> **Higher National School of Advanced Technologies (ENSTA) - First Semester 2026**  
> **Module :** WAMD (*Web and Mobile Development*)  
> **Student :** `ENSTA WAMD Student`  
> **Teacher :** Dr. S. SENHADJI  

This directory contains the independent Node.js / Express.js REST API for Fruico with MongoDB (Mongoose), JWT authentication, OAuth 2.0 testing support, and rate limiting.

Please refer to the main repository [`../README.md`](../README.md) for full project architecture, screenshots guide, and detailed specifications.

## Quick Start (Backend)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Seed database with initial products & demo accounts
npm run seed

# 4. Start backend in development mode
npm run dev
```

- API Base URL: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`
- Postman Collection: `../postman/Fruico_TP3_API.postman_collection.json`
