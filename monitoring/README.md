# ShopEase Monitoring

Prometheus + Grafana monitoring for ShopEase, running as Docker containers on the same EC2 instance.

| Tool | Job |
|---|---|
| Prometheus | Collects and stores metrics every 15 seconds (15 days kept) |
| Node Exporter | Server CPU, RAM, disk, network |
| cAdvisor | Per-container CPU and memory |
| Blackbox Exporter | Checks https://shop.vybops.com and /api/health like a real user, plus SSL expiry |
| Grafana | Dashboards (`shopease-dashboard.json`) |

## Run
```bash
cp .env.example .env   # set a strong password
docker compose up -d
```
Prometheus and Grafana listen on 127.0.0.1 only. View them through an SSH tunnel:
```bash
ssh -i key.pem -L 3000:localhost:3000 -L 9090:localhost:9090 ubuntu@<server>
```

## Notes
- **Low memory:** the instance has under 1 GB of RAM, so a 2 GB swap file was added and each tool has a `mem_limit`.
- **cAdvisor + Docker's containerd image store:** cAdvisor's Docker integration fails with "failed to identify the read-write layer ID" because the old `layerdb` files no longer exist. Fixed by reading from containerd directly (`--containerd-namespace=moby`) and relabelling the `image` label into `name` in Prometheus.
