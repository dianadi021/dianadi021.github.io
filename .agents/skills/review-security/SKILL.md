---
name: review-security
description: Activate this skill when auditing application security across any stack - OWASP Top 10 / ASVS, authN/authZ, secrets, injection, supply chain, Docker/CI security, and data privacy. Use as the fallback reviewer for stacks without a dedicated review-* skill.
---

# 🛡️ Skill: Security Review (Lintas Stack)

Skill ini memegang **kontrol keamanan lintas stack**. Review stack-spesifik (`review-*`) merujuk ke sini, bukan menduplikasi.

## 0. Protokol
1. Tentukan scope (diff/modul/repo) & trust boundary (browser, API, DB, queue, pihak ketiga).
2. Jalankan tooling dari `CONTEXT.md`, lalu SCA/secret scan bila tersedia: `npm audit` / `composer audit` / `pip-audit`, `gitleaks`, `trivy` (image), `semgrep`.
3. Setiap temuan wajib `file:line` + bukti. Dimensi tak diperiksa = **NOT CHECKED**.

## 1. Checklist (OWASP Top 10:2021 → ASVS)
- [ ] **A01 Access Control:** otorisasi per aksi di server; filter tenant/user dari sesi; deny-by-default; anti-IDOR; CORS whitelist.
- [ ] **A02 Crypto:** TLS wajib; password Argon2id/bcrypt; tidak ada MD5/SHA1 untuk keamanan; kunci dari secret manager; cookie `HttpOnly; Secure; SameSite`.
- [ ] **A03 Injection:** parameter binding (SQL), sanitasi operator NoSQL (`$where`, `$ne` dari input), tanpa `exec`/`eval` dari input, template aman, output encoding (XSS), CSP.
- [ ] **A04 Insecure Design:** rate limit, lockout, idempotency, batas ukuran/jumlah, threat model untuk fitur sensitif (uang, auth).
- [ ] **A05 Misconfig:** debug off di produksi, security headers (`helmet`/`shield`), error tanpa stack trace, port/service tak perlu tertutup, Redis/Mongo/Postgres tidak terbuka publik & berautentikasi.
- [ ] **A06 Komponen Rentan:** lockfile, audit CVE, tidak ada dependensi abandoned, image Docker di-pin.
- [ ] **A07 AuthN:** sesi/token expiry & rotasi, refresh token revocable, MFA untuk admin, tidak ada user enumeration, reset password token sekali pakai.
- [ ] **A08 Integritas:** verifikasi webhook (HMAC), pipeline CI least-privilege, `actions` pihak ketiga di-pin ke SHA, tidak ada deserialisasi tak tepercaya.
- [ ] **A09 Logging:** audit trail aksi sensitif, log bebas PII/token, alert untuk anomali.
- [ ] **A10 SSRF:** URL input user divalidasi allowlist; blokir IP internal/metadata.
- [ ] **Upload:** validasi MIME+ekstensi+ukuran, simpan di luar webroot, nama acak.
- [ ] **Secrets:** tidak ada di repo/history/bundle/image layer; `.env` di-ignore; ada rotasi.
- [ ] **Privasi:** minimisasi data PII, enkripsi at-rest untuk data sensitif, kebijakan retensi/hapus (UU PDP / GDPR bila relevan).
- [ ] **CI/CD & Container:** secret via CI secret store, token `permissions:` minimal, container non-root, tanpa `--privileged`.

## 2. Format Laporan
Gunakan format §7 AGENTS.md (Temuan Report). Severity: **BLOCKER** (RCE, auth bypass, IDOR, secret bocor, SQLi) · **MAJOR** (XSS, CSRF, misconfig kritis, tanpa rate limit di auth) · **MINOR** · **NIT**. Sertakan referensi CWE/OWASP per temuan.
