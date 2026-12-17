---
name: security-checklist
description: Security and privacy checklist to answer before opening any PR — authorization, ownership, personal data, input, files, logging, rate limits, secrets, audit. Use on every PR; always on authentication, payments, files and infrastructure.
---

# Security checklist

Answer each item in the PR description (✓ or N/A with a reason).

1. **Authentication:** every new endpoint requires it unless it is public by design.
2. **Permissions:** every endpoint checks a permission; tests cover each role, allowed and denied.
3. **Ownership:** the code checks the actor owns or may act on the record (no IDOR).
4. **Data exposure:** responses, events, HTML and file metadata contain only what that role may see.
5. **Logging:** no personal data, tokens, passwords, one-time codes, IDs or private URLs in logs or metric labels.
6. **Input:** validated at the boundary (size, format, allowed values); queries use bound parameters only.
7. **Files:** type and size checked, metadata stripped, stored privately, short-lived download links issued
   after a permission check.
8. **Rate limits:** on public, login, OTP and write endpoints that can be abused.
9. **Secrets:** none in code, config or tests; read from the secret store.
10. **Sensitive fields:** encrypted at rest where the project requires it.
11. **Audit:** approvals, rejections, money movements, config changes and sensitive reads are recorded.
12. **Dependencies:** new ones are needed, maintained and free of known vulnerabilities.
13. **CI and infra changes:** no new secrets in steps, no `pull_request_target`, actions pinned, minimal permissions.
