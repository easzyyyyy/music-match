# 📋 TODOs - Music Match Project

---

## 📊 PRIORITIES SUMMARY

| Priority | File/Area                | TODO/Feature                          | Effort | Impact |
| -------- | ------------------------ | ------------------------------------- | ------ | ------ |
| ⭐⭐⭐   | .github/                 | Git branching strategy + protection   | 1h     | 🔥🔥🔥 |
| ⭐⭐⭐   | root, backend, frontend  | Pre-commit hooks (husky, lint-staged) | 2h     | 🔥🔥🔥 |
| ⭐⭐⭐   | .env.example             | Validation des variables d'env        | 1h     | 🔥🔥   |
| ⭐⭐     | .github/                 | PR template + CODEOWNERS              | 1h     | 🔥🔥   |
| ⭐⭐⭐   | backend/                 | CI backend (lint, test, build)        | 2h     | 🔥🔥🔥 |
| ⭐⭐⭐   | frontend/                | CI frontend (lint, type-check)        | 2h     | 🔥🔥🔥 |
| ⭐⭐     | README.md                | Status badges, coverage               | 1h     | 🔥🔥   |
| ⭐⭐⭐   | railway.json, Dockerfile | Railway deploy + Docker opti          | 3h     | 🔥🔥🔥 |
| ⭐⭐     | backend/                 | Winston logging + Sentry              | 2h     | 🔥🔥   |
| ⭐       | backend/, frontend/      | Request ID, Error boundaries          | 1h     | 🔥     |
| ⭐⭐     | renovate.json            | Renovate config, security scan        | 1h     | 🔥🔥   |
| ⭐       | mobile (eas.json)        | EAS build config, QR code             | 2h     | 🔥     |

**Total recommended effort**: ~18h

---

## 📝 Notes

-   All TODOs have been added in the source code with detailed explanations
-   Search for `TODO:` in the project to find them
-   Priorities are based on user impact and scalability

---

## 🚀 CI/CD & DevOps Roadmap

### Sprint 1 - Foundations (1 jour) ⭐⭐⭐

-   [ ] Git branching strategy + branch protection
-   [ ] Pre-commit hooks (husky + lint-staged)
-   [ ] .env.example files avec validation
-   [ ] PR template + CODEOWNERS

### Sprint 2 - CI Basique (1 jour) ⭐⭐⭐

-   [ ] .github/workflows/ci-backend.yml (lint, test)
-   [ ] .github/workflows/ci-frontend.yml (lint, type-check)
-   [ ] Code coverage report
-   [ ] Status badges dans README

### Sprint 3 - Railway Deployment (1 jour) ⭐⭐⭐

-   [ ] railway.json configuration
-   [ ] Dockerfile optimization (multi-stage)
-   [ ] Health check endpoints (/health, /ready)
-   [ ] Auto-deploy from main branch
-   [ ] Environment variables setup

### Sprint 4 - Monitoring & Logs (demi-journée) ⭐⭐

-   [ ] Winston structured logging
-   [ ] Sentry integration (free tier)
-   [ ] Request ID middleware
-   [ ] Error boundaries (React Native)

### Sprint 5 - Dependencies (2h) ⭐⭐

-   [ ] Renovate configuration
-   [ ] Security scanning (npm audit in CI)
-   [ ] Dependabot alerts

### Sprint 6 - Mobile Build (demi-journée) ⭐

-   [ ] EAS build configuration
-   [ ] GitHub Actions mobile workflow
-   [ ] Version bumping script
-   [ ] QR code generation pour portfolio

### Sprint 7 - Advanced (optionnel) ⭐

-   [ ] Database migration strategy
-   [ ] Semantic versioning automation
-   [ ] Changelog generation
-   [ ] Docker image caching optimization

---

## 💰 Estimation des Coûts (Portfolio)

| Service            | Coût            | Notes                       |
| ------------------ | --------------- | --------------------------- |
| **Railway**        | ~$5-10/mois     | Shared resources suffisent  |
| **EAS Build**      | FREE            | 30 builds/mois largement ok |
| **Sentry**         | FREE            | 5k errors/mois              |
| **GitHub Actions** | FREE            | 2000 min/mois (public repo) |
| **Domain**         | ~$12/an         | Optionnel pour portfolio    |
| **TOTAL**          | **~$5-10/mois** | Sans stores mobiles         |

Si tu veux publier sur stores :

-   Google Play : +$25 one-time
-   Apple Store : +$99/an

---

## 🛠️ Upcoming Tasks (Backlog)

-   Add Prometheus and Grafana services to docker-compose.yml:

    prometheus:
    image: prom/prometheus
    volumes: - ./prometheus.yml:/etc/prometheus/prometheus.yml

    grafana:
    image: grafana/grafana
    ports: - "3001:3000"
