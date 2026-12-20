---
paths:
  - 'app/**'
---

# App

## Security-check with security-audit skill after every feature
Before reporting any feature or behavior change as complete, load the project `security-audit` skill (.agents/skills/security-audit) and run its focused change (diff) review over the changed files, covering as applicable: authentication, authorization/ownership, tenant isolation, validation and mass assignment, injection, XSS/output encoding, CSRF, file uploads, secrets/config, and rate limiting. Fix confirmed findings, rerun the affected tests, and state the security-check outcome in the final summary. Pure copy/styling/layout-only changes are exempt.
