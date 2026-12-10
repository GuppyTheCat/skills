---
name: troubleshooting-docker-compose
description: >-
  Docker Compose dev: use when bind mounts block rm or git worktree remove,
  published ports hang, or DNS fails with EAI_AGAIN.
---

# Docker Compose dev traps

## Root-owned bind mount

Files written by a root dev container onto a bind mount are root-owned on the host and block host `rm` or `git worktree remove`.

- **Container running:** remove or `chown` the files through `docker compose exec <service> ...`.
- **Container stopped (or cleaning a worktree):** run a one-shot container mounted at the affected path:

  ```bash
  docker run --rm -v "$PWD:/work" alpine rm -rf /work/.nuxt
  ```

## Published port stall

When a published port accepts the TCP connection and then hangs, compare the host routing table (`ip route`) against the Compose bridge subnet (`docker network inspect <network>`). If a VPN or host route overlaps the bridge subnet, fix the route or reach the container by its bridge address or through `docker compose exec`.

## Taken host port and `EAI_AGAIN`

Give each local stack its own host port. If `docker compose up` fails to bind a taken host port, the container can start on loopback only without joining the Compose network, causing other services or commands to fail DNS lookup with `EAI_AGAIN`. Free the port (or assign an unused one) and **recreate** the container (`docker compose up -d --force-recreate`, or `docker compose down` then `docker compose up -d`) — `docker compose restart` does not re-attach the network.
