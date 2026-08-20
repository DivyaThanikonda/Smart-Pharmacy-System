# Architecture Diagram

```mermaid
flowchart LR
  U[Pharmacist / Admin] --> FE[React Frontend<br/>Vite :5173]
  FE --> BE[Express Backend<br/>Node.js :5000]
  BE --> DB[(PostgreSQL<br/>Medicine + Audit Data)]
  BE --> API[REST API]
```

# Docker Deployment

```mermaid
flowchart TB
  C[Docker Compose] --> F[frontend container]
  C --> B[backend container]
  C --> D[postgres container]
  F --> B
  B --> D
  D --> V[(postgres_data volume)]
```

# Git Workflow

```mermaid
gitGraph
  commit id: "initial"
  branch develop
  checkout develop
  branch feature/inventory
  checkout feature/inventory
  commit id: "add inventory API"
  checkout develop
  merge feature/inventory
  branch feature/traceability
  checkout feature/traceability
  commit id: "add traceability"
  checkout develop
  merge feature/traceability
  checkout main
  merge develop tag: "v1.0.0"
```
