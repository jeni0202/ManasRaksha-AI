# ManasRaksha AI

ManasRaksha AI is a multilingual, trauma-informed well-being and care-coordination prototype. It demonstrates how voluntary check-ins, human review, and de-identified district reporting can fit into one role-based application.

> **Prototype and safety notice:** This repository uses synthetic demonstration records. The well-being indicators are transparent rule-based decision support—not medical or psychological diagnoses. The application does not provide crisis response, treatment, legal decisions, live AI inference, or external notifications. It is not a production health-record system.

## Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [How the application works](#how-the-application-works)
- [Repository layout](#repository-layout)
- [Run locally on Windows](#run-locally-on-windows)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Data, authentication, and privacy](#data-authentication-and-privacy)
- [Validation and tests](#validation-and-tests)
- [Known prototype limits](#known-prototype-limits)

## Features

### Beneficiary / survivor portal

- Creates a fictional, pseudonymous profile; the API generates the anonymous account ID and alias. The alias supplied during registration is not stored.
- Records voluntary daily mood check-ins or short written reflections.
- Captures a self-reported well-being score (1–10), rest score (1–5), safety/comfort score (1–5), preferred language, and an optional request for human follow-up.
- Shows the user's own check-in history, trend chart, and support requests.
- Lets the user request a confidential chat, voice callback, or support-centre visit and choose a preferred contact window.
- Lets the user change the interface language and save a preferred language on their profile.
- Provides a reset action that clears only the authenticated user's check-ins and support requests; it does not delete the profile or reset shared counsellor/district data.
- Does not require anyone to recount a traumatic event.

### Counsellor portal

- Presents fictional cases and seeded decision-support alerts for human review.
- Filters cases by search text, alert level, follow-up status, and district zone.
- Acknowledges alerts, changes case follow-up status, adds human-authored follow-up notes, and updates intervention status.
- Shows each case's synthetic check-in trend and relevant support coordination context.
- Does not make an automated clinical decision or send an external alert.

### District officer portal

- Shows aggregate, de-identified well-being trends, zone summaries, service capacity, response measures, and reports.
- Filters geographic zones and partner-service units by category and capacity.
- Creates synthetic snapshot reports and exports anonymized report data as JSON.
- The district API deliberately returns only `trends`, `zones`, `services`, and `reports`; it does not return individual profiles, reflections, notes, or cases.

### Shared application features

- English, Hindi, Marathi, Tamil, Bengali, and Telugu interface translations.
- Role-specific navigation and protected portal routes. Users without a valid portal session are redirected to the sign-in page; expired API sessions are cleared.
- Responsive layouts, accessible form controls, status/empty/loading states, and charts.
- Synthetic data for demonstration; no external messaging, referral, analytics, or clinical systems are connected.

## Technology stack

| Area | Technologies | Purpose |
|---|---|---|
| Web application | Next.js 16 App Router, React 19, TypeScript 5 | Page routing, client-side portal interactions, typed UI |
| Styling and UI | Tailwind CSS 4, Lucide React, class-variance-authority, clsx, tailwind-merge | Responsive styling, icons, reusable variants and class composition |
| Forms and validation | React Hook Form, Zod, `@hookform/resolvers` | Form state, client-side input validation, and API response-shape validation |
| Charts | Recharts | Well-being, district trend, and zone visualizations |
| API | Python 3.11+, FastAPI, Pydantic 2, Uvicorn | JSON endpoints, request validation, OpenAPI documentation, local ASGI server |
| Persistence | Firestore (Render), SQLite (local development), Firebase Admin SDK | Cloud data persistence and local development/test storage |
| Tests | Python `unittest`, FastAPI `TestClient` | API workflows, persistence, validation, authentication, and role-boundary checks |

## How the application works

1. **The browser loads the Next.js app.** The public landing page and sign-in form are under `frontend/src/app`.
2. **The user signs in or registers.** The login endpoint checks the username, password, and selected role. Victim registration creates an anonymous profile and returns an access token.
3. **The browser stores the API token for the current tab/session.** The frontend reads the `X-Access-Token` response header and sends later requests as `Authorization: Bearer <token>`.
4. **The API checks both identity and role.** Protected endpoints require a valid, unexpired token and the role authorized for that endpoint.
5. **The API persists data.** Local development uses SQLite for account/shared state and Firestore for victim records; Render uses Firestore for all persistent state. Victim data is scoped to the signed-in anonymous profile; counsellor and district operations are role-gated.
6. **The UI validates API responses.** The frontend uses Zod schemas before treating responses as portal data and displays errors rather than silently pretending failed requests succeeded.

### Well-being decision-support rules

`backend/services/wellbeing_service.py` evaluates only the explicitly submitted mood, scores, and support-request flag. It does **not** analyze the reflection text, perform sentiment or voice analysis, or call a machine-learning model.

- A reason is recorded when the user requested support, reports safety/comfort at 2 or below, reports rest at 2 or below, selects `anxious`, `overwhelmed`, or `distressed`, or reports a well-being score of 4 or below.
- `priority`: well-being score is 2 or below, or safety/comfort is 2 or below together with `overwhelmed` or `distressed`.
- `elevated`: well-being score is 4 or below, or rest is 2 or below together with `anxious`, `overwhelmed`, or `distressed`.
- `watch`: well-being score is below 6, rest is 3 or below, mood is `tired` or `anxious`, or human support was requested.
- Otherwise, the indicator is `stable`.

These are illustrative thresholds for a demo. They are not validated clinical criteria and do not trigger automatic protection, treatment, or legal actions. A trained person must review context.

## Repository layout

```text
.
├── README.md
├── backend/
│   ├── main.py                 # FastAPI app, lifecycle, CORS, error handlers
│   ├── authentication.py       # Password hashing, bearer tokens, role checks
│   ├── database.py             # Local SQLite and hosted persistence dispatch
│   ├── firestore_database.py   # Firestore-backed hosted persistence
│   ├── models.py               # Initial synthetic case and aggregate data
│   ├── schemas.py              # Pydantic request/response models and constraints
│   ├── routers/
│   │   ├── auth.py
│   │   ├── victim.py
│   │   ├── counsellor.py
│   │   └── district.py
│   ├── services/
│   │   └── wellbeing_service.py
│   └── tests/
│       └── test_api.py
└── frontend/
    ├── src/app/                # Landing, login, and role portal routes
    ├── src/components/
    │   ├── auth/               # Protected portal routing
    │   ├── charts/
    │   ├── dashboard/
    │   ├── forms/
    │   ├── layout/
    │   └── ui/
    ├── src/lib/
    │   ├── api-client.ts       # HTTP client, response validation, optional demo fallback
    │   ├── demo-auth.ts        # Client-side demo display session
    │   ├── i18n.tsx            # Language store and translation catalog
    │   └── mock-data.ts        # Synthetic frontend seed data
    └── src/types/              # Shared TypeScript domain contracts
```

## Run locally on Windows

Use two PowerShell terminals: one for the API and one for the frontend.

### 1. Set up and start the backend

From the repository root:

```powershell
Set-Location .\backend
py -3.11 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Set a fresh signing key and unique bootstrap passwords in the same terminal. Do not copy real credentials into source control:

```powershell
$env:MANASRAKSHA_SECRET_KEY = (python -c "import secrets; print(secrets.token_urlsafe(48))")
$env:MANASRAKSHA_COUNSELLOR_USERNAME = "CNSL-DEMO-09"
$env:MANASRAKSHA_COUNSELLOR_PASSWORD = "<your-unique-password-at-least-12-characters>"
$env:MANASRAKSHA_DISTRICT_USERNAME = "DIST-DEMO-04"
$env:MANASRAKSHA_DISTRICT_PASSWORD = "<a-different-unique-password-at-least-12-characters>"
$env:MANASRAKSHA_DEMO_VICTIM_PASSWORD = "<another-unique-password-at-least-12-characters>"
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The secret key must contain at least 32 characters. Each bootstrap password must contain at least 12 characters. Those environment variables are required when the application starts; the example environment file is a template and is not loaded automatically. Keep the terminal open while using the API.

The API is available at `http://127.0.0.1:8000`. Interactive OpenAPI docs are at `http://127.0.0.1:8000/docs`; ReDoc is at `http://127.0.0.1:8000/redoc`.

### 2. Set up and start the frontend

In a second terminal:

```powershell
Set-Location .\frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

The example frontend configuration points to the local API and disables the browser-only fallback. Open `http://localhost:3000`.

### 3. Sign-in accounts

The default demo usernames are:

| Portal role | Default username | Password |
|---|---|---|
| Beneficiary / victim | `MR-ANON-4821` | Value of `MANASRAKSHA_DEMO_VICTIM_PASSWORD` |
| Counsellor | `CNSL-DEMO-09` | Value of `MANASRAKSHA_COUNSELLOR_PASSWORD` |
| District officer | `DIST-DEMO-04` | Value of `MANASRAKSHA_DISTRICT_PASSWORD` |

The usernames can be changed with `MANASRAKSHA_COUNSELLOR_USERNAME` and `MANASRAKSHA_DISTRICT_USERNAME`. The initial victim account always uses `MR-ANON-4821`. Newly registered users receive a generated `MR-ANON-...` username and choose their own password; save both to sign in again.

> Bootstrap accounts are created on first startup and are not silently reset if they already exist in the database. If you change a password environment variable after the account has been created, that alone does not change the stored password.

## Configuration

### Backend environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `MANASRAKSHA_SECRET_KEY` | Yes | HMAC signing key for bearer tokens; minimum 32 characters |
| `MANASRAKSHA_COUNSELLOR_USERNAME` | No | Bootstrap counsellor username; defaults to `CNSL-DEMO-09` |
| `MANASRAKSHA_COUNSELLOR_PASSWORD` | Yes | Bootstrap counsellor password; minimum 12 characters |
| `MANASRAKSHA_DISTRICT_USERNAME` | No | Bootstrap district username; defaults to `DIST-DEMO-04` |
| `MANASRAKSHA_DISTRICT_PASSWORD` | Yes | Bootstrap district password; minimum 12 characters |
| `MANASRAKSHA_DEMO_VICTIM_PASSWORD` | Yes | Password for the initial `MR-ANON-4821` account; minimum 12 characters |
| `MANASRAKSHA_DB_PATH` | No | SQLite local-development path; defaults to `backend/manasraksha_demo.db` |
| `MANASRAKSHA_CORS_ORIGINS` | No | Comma-separated frontend origins; defaults to the two localhost development origins |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Optional | Local/alternative service-account JSON stored as a private secret |
| `GOOGLE_APPLICATION_CREDENTIALS` | Optional alternative | Path to a mounted service-account JSON file; local default is `backend/secrets/firebase-service-account.json` |
| `FIREBASE_PROJECT_ID` | Required for hosted Firestore | Google Cloud project containing Firestore |
| `MANASRAKSHA_PERSISTENCE` | Set to `firestore` on Render | Selects Firestore for all backend persistence |

### Frontend environment variables

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8000` | Base URL used by the browser API client |
| `NEXT_PUBLIC_USE_DEMO_FALLBACK` | `false` | When explicitly `true`, use a browser `localStorage` synthetic store instead of the API |

The local-storage fallback is for isolated UI demonstrations only; it is not the normal API-backed flow and does not provide the backend's persistent storage or security boundaries. Next.js public environment variables are bundled into browser code; never put secrets in `NEXT_PUBLIC_*` values.

## API reference

All application endpoints use the `/api/v1` prefix and JSON request/response bodies. Pydantic converts snake_case Python fields to camelCase JSON names. Protected endpoints require `Authorization: Bearer <token>`.

### Authentication and shared endpoints

| Method and path | Auth | Purpose |
|---|---|---|
| `GET /` | No | Basic API welcome response |
| `GET /health` | No | Health check |
| `POST /api/v1/auth/login` | No | Verify a username, password, and requested role; returns account details in JSON and the bearer token in the `X-Access-Token` response header |

Login request:

```json
{
  "username": "CNSL-DEMO-09",
  "password": "<configured-password>",
  "role": "counsellor"
}
```

The `role` must be `victim`, `counsellor`, or `district` and must match the account. The frontend stores the returned token in `sessionStorage` and attaches it to subsequent API requests.

### Beneficiary / victim endpoints

| Method and path | Auth | Purpose and response |
|---|---|---|
| `GET /api/v1/victim/workspace` | Victim | Read only the signed-in user's profile, check-ins, and support requests |
| `POST /api/v1/victim/register` | No | Create a fictional anonymous profile and account; returns `201` and an access token header |
| `PATCH /api/v1/victim/language` | Victim | Update the profile's preferred language |
| `POST /api/v1/victim/checkins` | Victim | Save a check-in and return the updated workspace plus a rule-based well-being indicator |
| `POST /api/v1/victim/support-requests` | Victim | Save a support request; returns `201` and the user's request list |
| `POST /api/v1/victim/reset` | Victim | Clear only this profile's check-ins and support requests; returns `204` |

Example check-in:

```json
{
  "id": "chk-example-001",
  "dateLabel": "15 Dec",
  "timestamp": "2026-12-15T10:30:00+05:30",
  "mood": "calm",
  "wellbeingScore": 7.5,
  "sleepRested": 4,
  "safetyComfort": 4,
  "note": "",
  "language": "English",
  "supportRequested": false,
  "entryMode": "mood"
}
```

Check-in constraints include a well-being score from 1 to 10 and rest/safety scores from 1 to 5. Mood is one of `calm`, `hopeful`, `tired`, `anxious`, `overwhelmed`, or `distressed`; entry mode is `mood` or `text`.

Example support request:

```json
{
  "id": "sup-example-001",
  "createdAt": "2026-12-15T10:35:00+05:30",
  "channel": "Voice Callback",
  "preferredWindow": "Afternoon (12 PM - 4 PM)",
  "comfortNote": "",
  "status": "Queued (Demo)"
}
```

Supported channels: `Confidential Chat`, `Voice Callback`, `Support Centre Visit`. Supported windows: `Morning (9 AM - 12 PM)`, `Afternoon (12 PM - 4 PM)`, `Evening (4 PM - 8 PM)`, `As soon as possible`.

Victim registration requires `alias`, `ageBand`, `districtZone`, `preferredLanguage`, `contactPreference`, and a password of 12–128 characters. The configured demo zones are Central Ward, North Ward, Riverbend Block, East Sub-Division, and South Rural Cluster. The API generates the actual anonymous ID and alias; it does not retain the submitted alias.

### Counsellor endpoints

| Method and path | Auth | Purpose and response |
|---|---|---|
| `GET /api/v1/counsellor/workspace` | Counsellor | Read synthetic cases and alerts |
| `POST /api/v1/counsellor/alerts/{alert_id}/acknowledge` | Counsellor | Acknowledge one alert; returns the alert list |
| `PATCH /api/v1/counsellor/cases/{case_id}/followup-status` | Counsellor | Set a case's follow-up status; returns the cases |
| `POST /api/v1/counsellor/cases/{case_id}/notes` | Counsellor | Add a follow-up note; the API sets the author from the authenticated account |
| `PATCH /api/v1/counsellor/cases/{case_id}/interventions/{intervention_id}` | Counsellor | Set intervention status and optional outcome note; without a body, cycles Scheduled → In Progress → Completed → Scheduled |

Follow-up status values are `Pending Follow-up`, `Outreach Scheduled`, `Follow-up Completed`, and `Routine Monitoring`.

Example status request:

```json
{
  "followUpStatus": "Outreach Scheduled"
}
```

Example note:

```json
{
  "id": "note-example-001",
  "date": "15 Dec 2026",
  "author": "This value is replaced by the authenticated account",
  "contactMode": "Phone Check-in",
  "summary": "Synthetic follow-up note",
  "nextAction": "Continue routine follow-up"
}
```

Supported note contact modes: `Phone Check-in`, `In-Person Session`, `Secure Message`, `Care Plan Review`.

### District endpoints

| Method and path | Auth | Purpose and response |
|---|---|---|
| `GET /api/v1/district/overview` | District | Read aggregate trends, zones, services, and reports only |
| `POST /api/v1/district/reports/snapshot` | District | Save an aggregate report snapshot; returns `201` and the report list |

Report snapshot fields: `id`, `title`, `period`, `generatedDate`, `scope`, `summary`, and `status` (`Ready (Synthetic)` or `Scheduled`). Common personal identifiers/contact details in the report's title, period, scope, and summary are rejected by validation. This validation is a safeguard for the prototype, not a substitute for a formal privacy review.

### API errors

- `401 Unauthorized`: missing, invalid, expired token, or invalid login.
- `403 Forbidden`: valid account but wrong role for the endpoint.
- `404 Not Found`: requested profile, case, alert, or intervention does not exist.
- `422 Unprocessable Entity`: request failed schema or configured-zone validation.
- `500 Internal Server Error`: unexpected server failure; details are logged server-side rather than returned.

## Data, authentication, and privacy

- **Persistence:** local development uses SQLite at `backend/manasraksha_demo.db` by default. Render uses Firestore for all application state, so no local disk persistence is required.
- **Stored records:** accounts, victim profiles, check-ins, well-being analyses, support requests, counsellor notes, interventions, audit events, and shared synthetic case/aggregate state.
- **Passwords:** stored as salted PBKDF2-HMAC-SHA256 hashes, not plaintext.
- **Tokens:** HMAC-signed bearer tokens expire after eight hours. Tokens are role-scoped and checked against the current account record. There is no refresh-token endpoint.
- **Browser storage:** the API token is held in tab-scoped `sessionStorage`; the UI language and demo display-session metadata use browser `localStorage`.
- **Role boundaries:** victim endpoints operate on the authenticated user's anonymous profile. Counsellor endpoints require the counsellor role. District endpoints require the district role and return aggregate/report data only.
- **Audit trail:** records account/role, action, resource type/ID, timestamp, and minimal metadata. It is designed not to store passwords, check-in text, or counsellor note text in audit details.
- **CORS:** the API allows the two localhost origins by default. Set `MANASRAKSHA_CORS_ORIGINS` to a comma-separated list of exact frontend origins when deployed; wildcard origins are rejected.
- **Firebase:** Render uses `FIREBASE_SERVICE_ACCOUNT_JSON` and `FIREBASE_PROJECT_ID`. Local development can use that variable, `GOOGLE_APPLICATION_CREDENTIALS`, or the ignored `backend/secrets/firebase-service-account.json`. Never commit service-account credentials.
- **Environment files:** `.env.example` files are templates, not automatically loaded configuration. Use private process environment variables or a suitable local secret manager; do not commit real keys or passwords.

## Validation and tests

Run the backend integration tests:

```powershell
Set-Location .\backend
.\venv\Scripts\python.exe -m unittest discover -s tests -v
```

The API tests cover login, protected access, role boundaries, registration, check-ins, support requests, notes, interventions, aggregate reports, persistence across app restarts, audit metadata, and validation failures. They use a temporary SQLite database and an isolated in-memory Firestore test double.

Run frontend checks:

```powershell
Set-Location .\frontend
npm run lint
npm run build
```

## Deploy a demonstration (Vercel + Render)

The frontend is hosted on Vercel and the FastAPI backend on Render. In this
setup, Render uses Firestore for **all** persistent backend data. Choose the
`frontend` GitHub branch for both services; the deployment commit is on that
branch, while `main` may not contain the latest changes.

1. In the [Firebase Console](https://console.firebase.google.com/), create or
   select a Firebase project. Open **Build → Firestore Database**, create a
   database in Native mode, and choose a location.
2. In **Project settings → Service accounts**, use **Firebase Admin SDK →
   Generate new private key** to download a service-account JSON key. This key
   is sensitive: do not commit it, place it in the repository, or paste it into
   chat. The backend uses the Admin SDK, so Firestore security rules do not
   grant browser access.
3. In Render, create a **Web Service** connected to this GitHub repository:
   - Branch: `frontend`
   - Root Directory: `backend`
   - Runtime: Python
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. In the Render service's **Environment** settings, add:
   - `MANASRAKSHA_PERSISTENCE` = `firestore`
   - `FIREBASE_PROJECT_ID` = your Firebase project ID
   - `FIREBASE_SERVICE_ACCOUNT_JSON` = the full service-account JSON, stored as
     a private/secret environment value in Render
   - `MANASRAKSHA_SECRET_KEY` = a unique random value of at least 32 characters
   - `MANASRAKSHA_COUNSELLOR_USERNAME` = `CNSL-DEMO-09` (or your chosen name)
   - `MANASRAKSHA_COUNSELLOR_PASSWORD` = a unique password of at least 12 characters
   - `MANASRAKSHA_DISTRICT_USERNAME` = `DIST-DEMO-04` (or your chosen name)
   - `MANASRAKSHA_DISTRICT_PASSWORD` = a different unique password of at least 12 characters
   - `MANASRAKSHA_DEMO_VICTIM_PASSWORD` = another unique password of at least 12 characters
   - `MANASRAKSHA_CORS_ORIGINS` = the exact Vercel production origin, for example
     `https://your-project.vercel.app`

   Keep the service-account JSON and passwords in Render's secret settings;
   never add them to a `.env` file that you commit. Deploy the service and copy
   its public HTTPS URL. Render's local filesystem is not used for persistence.
5. In Vercel, import the same repository:
   - Production Branch: `frontend`
   - Root Directory: `frontend`
   - Environment variable `NEXT_PUBLIC_API_BASE_URL` = the Render service's
     public HTTPS URL
   - Environment variable `NEXT_PUBLIC_USE_DEMO_FALLBACK` = `false`

   Deploy or redeploy the Vercel project after saving the environment variables.
6. Open `https://YOUR_RENDER_SERVICE.onrender.com/health` and confirm it returns
   a healthy status. Then open the Vercel production URL and test registration,
   sign-in, and portal workflows. If you use a custom Vercel domain, update
   Render's `MANASRAKSHA_CORS_ORIGINS` to that exact origin and redeploy Render.

Render uses Firestore for accounts, demo/counsellor state, audit events, and
victim workspaces when `MANASRAKSHA_PERSISTENCE=firestore`, so service restarts
do not depend on local disk. A new Firestore deployment initializes synthetic
demo state; local SQLite records are not automatically imported. For local
development, SQLite remains the default for accounts and shared state. This
deployment is for synthetic demonstration data only, not real personal or
health data.

This is deployment guidance for a synthetic demonstration only, not approval
for real personal or health data. Review the prototype limits below before
making it publicly accessible.

## Known prototype limits

- All included portal records and district metrics are fictional demonstration data.
- Well-being indicators use explicit form values and fixed rules; there is no trained or live AI model.
- No email, SMS, chat provider, phone callback, referral network, or external notification is integrated.
- This project has not been presented as a clinical device, emergency service, or production-ready privacy/compliance implementation.
- Production use would require a security/privacy review, deployment-specific secrets and storage, operational monitoring, backup/retention policies, clinical governance, and integration testing.

For backend-specific persistence and role-boundary notes, see [backend/README.md](./backend/README.md).
