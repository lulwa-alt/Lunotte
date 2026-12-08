---
name: LUNOTTE Supabase auth
description: Email confirmation behavior for the LUNOTTE Supabase Auth project.
---

LUNOTTE email/password registration requires email confirmation before the new user is signed in. A live registration sent a confirmation email on 2026-12-08.

**Why:** The test address received a confirmation email and remained unconfirmed.

**How to apply:** Treat a signup response without a session as pending confirmation. Do not report successful login until Supabase returns an authenticated session.
