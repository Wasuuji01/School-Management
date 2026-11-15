# School Management System

A secure, reliable, responsive School Management System for a CBSE school in India (Nursery to Class XII, 2,000+ students).

> **Authoritative specification:** See [`PRD.md`](PRD.md) — the single source of truth for all product, design, architecture, database, API, security, and operational requirements.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 19 + Angular Material + SCSS |
| Backend | Java 21 + Spring Boot 3.x + Spring Security |
| Database | MySQL 8.x (InnoDB, utf8mb4) |
| Cache | Redis 7.x |
| Auth | Supabase Auth (JWT) |
| Storage | Supabase Storage (private buckets) |
| Payments | Cashfree Payments |
| CI/CD | GitHub Actions + Docker |

## Quick Start (Local Development)

### Prerequisites

- Java 21 (LTS)
- Node.js 20+ (LTS) & npm
- Docker & Docker Compose
- Angular CLI (`npm install -g @angular/cli`)
- Git

### 1. Clone & configure

```bash
git clone <repository-url>
cd school-management-system
cp .env.example .env
# Edit .env with your local settings
```

### 2. Start infrastructure

```bash
docker compose up -d
```

This starts MySQL 8.x (port 3306), Redis (port 6379), and phpMyAdmin (port 8081).

### 3. Start the backend

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

API available at `http://localhost:8080`. Swagger UI at `http://localhost:8080/swagger-ui.html`.

### 4. Start the frontend

```bash
cd frontend
npm install
ng serve
```

App available at `http://localhost:4200`.

## Project Structure

```
school-management-system/
├── frontend/          # Angular 19 application
├── backend/           # Spring Boot 3.x REST API
├── infrastructure/    # Docker, proxy, deployment configs
├── scripts/           # Developer/ops utility scripts
├── docs/              # Supporting operational notes
├── PRD.md             # Master specification (source of truth)
├── docker-compose.yml # Local dev services
└── .env.example       # Environment variable template
```

## Development Guidelines

1. **Read `PRD.md`** before making changes
2. Backend enforces all authorization — Angular guards are UX only
3. Never expose JPA entities directly; use DTOs
4. Never commit secrets to Git
5. Every feature requires backend validation, authorization, and tests
6. Use Flyway migrations — never `ddl-auto=update` in production

## License

Private — All rights reserved.
