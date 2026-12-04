---
name: devops-ci-cd
description: Activate this skill when creating, reviewing, or debugging Docker setups, GitHub Actions / GitLab CI pipelines, deployments (including GitHub Pages), release/versioning, rollback, and observability baselines.
---

# ⚙️ Skill: DevOps, CI/CD & Release

## 0. Protokol
Baca `Dockerfile`, `docker-compose*.yml`, `.github/workflows/*`, `.gitlab-ci.yml`, dan perintah verifikasi di `CONTEXT.md`. Pipeline harus memanggil **perintah yang sama** dengan `CONTEXT.md` (satu sumber kebenaran). Target deploy/lingkungan tidak jelas → tanyakan.

## 1. Pipeline Gate (urut)
`install (frozen lockfile)` → `lint` → `typecheck` → `unit/integration test` (service container Postgres/Redis/Mongo) → `build` → `security scan` → `E2E (Cypress)` → `deploy`.
- [ ] Cache dependensi (`actions/cache`/`setup-*` cache); job paralel bila independen; `concurrency` untuk membatalkan run usang.
- [ ] Branch protection: PR wajib hijau + review; tidak ada push langsung ke `main`.
- [ ] Test DB memakai service container dengan healthcheck; migrasi dijalankan di CI (`migrate` + `rollback` check).
- [ ] Artefak test (laporan, screenshot/video Cypress) di-upload saat gagal.

## 2. GitHub Actions / GitLab CI
- [ ] `permissions:` minimal per workflow (`contents: read` default); action pihak ketiga di-pin SHA; tidak memakai `pull_request_target` dengan checkout kode PR tak tepercaya.
- [ ] Secret via Secrets/Variables (masked, protected); tidak di-echo; environment dengan approval untuk produksi.
- [ ] Timeout job; matrix versi runtime yang didukung; OIDC ke cloud bila ada (tanpa kredensial statis).
- [ ] GitLab: `rules:` (bukan `only/except`), `needs:` untuk DAG, `environment:` + `when: manual` untuk produksi, `cache`/`artifacts` dengan expiry.
- [ ] **GitHub Pages:** build statis via `actions/upload-pages-artifact` + `actions/deploy-pages`; `base` path benar; tidak ada secret di artefak; SPA fallback `404.html`.

## 3. Docker
- [ ] Multi-stage; base image di-pin (versi/digest, bukan `latest`); `.dockerignore` lengkap.
- [ ] Non-root `USER`; tanpa secret di `ENV`/layer (gunakan runtime env / BuildKit secret); `HEALTHCHECK`.
- [ ] Urutan layer untuk cache (copy lockfile → install → copy source); production deps saja.
- [ ] Compose: `depends_on` + `condition: service_healthy`, volume named untuk data, port DB/Redis tidak di-expose publik di produksi, resource limits.
- [ ] Scan image (`trivy`/`grype`).

## 4. Release & Rollback
- [ ] SemVer + Conventional Commits → changelog/tag (release-please / semantic-release).
- [ ] Strategi deploy sesuai risiko: rolling / blue-green / canary; **migrasi backward-compatible** (lihat `review-database-migration`) agar rollback kode aman.
- [ ] Rollback terdokumentasi & teruji (image tag sebelumnya, flag fitur); backup DB + uji restore berkala.
- [ ] Smoke test pasca-deploy; feature flag untuk fitur berisiko.

## 5. Observability
- [ ] Log JSON terstruktur + `request_id`; health/readiness endpoint; metrik (latency, error rate, saturation) & alert dengan ambang jelas; error tracking (Sentry); tidak ada PII di log.

## 6. Format Laporan
Format §7 AGENTS.md. Severity: **BLOCKER** (secret bocor, deploy tanpa gate, tanpa rollback untuk perubahan destruktif) · **MAJOR** (action tidak di-pin, root container, `latest`, tanpa cache/timeout) · **MINOR** · **NIT**.
