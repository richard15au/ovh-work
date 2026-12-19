---
title: Coolify, Self-Hosted Supabase (pgvector), and Vercel AI SDK Starter
date: 2026-12-19
tags: [changelog, infrastructure, coolify, supabase, ai-sdk]
---

## What changed
- Installed Coolify v4.7.12 on `vps-212c4cb4`, hardened Docker WAN ingress with a persistent `DOCKER-USER` firewall (`docker-user-firewall.service`), and migrated ports 80/443 cleanly from `main-stack-caddy-1` to Coolify's Traefik proxy while keeping `n8n.richv.win` and `vault.richv.win` online.
- Deployed Self-Hosted Supabase (14 containers, Postgres 17 with `pgvector` v0.8.2) inside Coolify under project `ovh-work` and applied the initial `documents` + `match_documents` migration with RLS enabled.
- Scaffolded a minimal Next.js 15 + Vercel AI SDK + Supabase `pgvector` starter app (with non-root standalone `Dockerfile`, Zod input validation, security headers, and Vitest unit tests) using the RichPlugin OmniRoute builder worker.
- Added a GitHub Actions CI & Coolify auto-deploy workflow that runs `typecheck`, `lint`, `test`, and `build`, then triggers Coolify deployment on push to `main`.

## Why
Provide a secure, self-hosted Vercel + Supabase + `pgvector` + Vercel AI SDK workflow on the OVH VPS with automated GitHub Actions deployments.

## Files
- `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs`
- `src/lib/ai.ts`, `src/lib/ai.test.ts`, `src/lib/supabase.ts`
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/api/health/route.ts`, `src/app/api/health/route.test.ts`, `src/app/api/chat/route.ts`
- `supabase/migrations/001_pgvector.sql`
- `Dockerfile`, `.dockerignore`, `.env.example`
- `.github/workflows/deploy.yml`
