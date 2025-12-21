# 📋 TODOs - Music Match Project

---

## 📊 PRIORITIES SUMMARY

| Priority | File | TODO | Effort | Impact |
| -------- | ---- | ---- | ------ | ------ |

**Total recommended effort**: ~0h

---

## 📝 Notes

-   All TODOs have been added in the source code with detailed explanations
-   Search for `TODO:` in the project to find them
-   Priorities are based on user impact and scalability

---

## 🛠️ Upcoming Tasks

-   Add Prometheus and Grafana services to docker-compose.yml:

    prometheus:
    image: prom/prometheus
    volumes: - ./prometheus.yml:/etc/prometheus/prometheus.yml

    grafana:
    image: grafana/grafana
    ports: - "3001:3000"
