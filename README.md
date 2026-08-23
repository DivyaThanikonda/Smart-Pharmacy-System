
# Smart Pharmacy Inventory & Drug Traceability System

Full-stack demo for the Git & Docker technical assignment.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Containerization: Docker Compose

## Features
- Medicine inventory dashboard
- Batch and expiry tracking
- Low-stock and expiry alerts
- Procurement/traceability event recording
- Inventory adjustment
- Compliance/traceability API
- PostgreSQL persistence
- Health-check endpoint

## Run with Docker
```bash
docker compose up --build
```

Open http://localhost:5173

Backend API: http://localhost:5000/api
Health: http://localhost:5000/api/health

## Git workflow suggestion
main <- release
main <- hotfix
develop <- feature/*
develop <- release/*
# smart-pharmacy-inventory

Updated by Divya on 23-08-2026 for Pull Request testing.
Testing Pull Request branch