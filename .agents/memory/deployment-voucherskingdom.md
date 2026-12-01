---
name: Production deployment (voucherskingdom.store)
description: How this project reaches production — it is NOT Replit deployment; it's an external server via SSH.
---

# Production deployment — external server, not Replit

**This project does NOT deploy via Replit.** Production is a self-managed DigitalOcean droplet
serving `voucherskingdom.store`.

- **Host:** `root@68.183.91.188` (SSH). An SSH key was added to the droplet's `authorized_keys`,
  so `ssh -i ~/.ssh/id_rsa root@68.183.91.188` works without a password. **Never store the login
  password anywhere.**
- **App location:** `/opt/vouchers-kingdom` (a copy of this monorepo).
- **Process manager:** PM2, app name `vouchers-kingdom` (cluster mode). Its entry is
  `artifacts/api-server/dist/index.mjs`.
- **Reverse proxy:** nginx → `localhost:3001` with Certbot SSL for `voucherskingdom.store`.
- **Single origin:** the Express api-server serves BOTH the built frontend
  (`artifacts/ahmed-activation/dist/public`) AND the `/api` routes on port 3001. So in production
  the frontend and API share an origin and `/api/...` just works.

## Deploy flow (what actually works here)
`rsync` is not installed locally and `sshpass`+rsync failed; use **tar piped over ssh**:
1. `pnpm run build` (root) — builds all artifacts.
2. `tar czf` the `dist/` of `artifacts/api-server` and `artifacts/ahmed-activation`, pipe each over
   ssh and untar into the matching `/opt/vouchers-kingdom/artifacts/<name>/` dir (clear old `dist/*` first).
3. `pm2 restart vouchers-kingdom --update-env`.
4. Verify: `curl https://voucherskingdom.store/api/healthz` and check the served bundle hash changed
   (`curl .../ | grep assets/index-*.js`) — the page HTML is a Vite shell, so page text lives in the JS bundle, not initial HTML.

**Why:** the user hosts on their own VPS and asked the agent to push changes there directly over the
Replit shell. Local Replit workflows are only for dev preview; they are not the production target.

## Local dev caveat
Locally the frontend (vite) and api-server run on separate ports with **no proxy**, so browser
`/api/...` calls fail in the Replit preview. Verify API behavior with `curl localhost:8080/api/...`
(api-server listens on 8080 internally) and do end-to-end checks against the live site after deploy.
