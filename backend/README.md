# ManasRaksha FastAPI Backend

## Database and access control

Local development defaults to SQLite for accounts, counsellor notes,
interventions, audit events, and synthetic demo state, while victim workspace
records are synchronized to Firestore. Set `MANASRAKSHA_PERSISTENCE=firestore`
on Render to use Firestore for all persistent application data, including
accounts, shared case/report state, audit events, and victim workspaces. This
avoids relying on the hosting service's local filesystem.

Victim accounts use their generated anonymous ID as the username. Passwords are
stored as salted PBKDF2-SHA256 hashes. Counsellor and district accounts are
bootstrapped from environment credentials on first startup. Role-scoped bearer
tokens expire after eight hours. Tokens are held by the browser in
`sessionStorage`; signing out removes the current browser token.

The district endpoints return only the district aggregate/report fields. They
never serialize individual victim profiles, check-ins, counsellor notes, or
cases. Audit events record account IDs, roles, action names, resource IDs, and
minimal non-sensitive metadata—not passwords, notes, or check-in text.

## Configure and run on Windows PowerShell

Use unique random values, and keep them out of source control and shared logs.
Set the environment in the same terminal that will start Uvicorn:

```powershell
$env:MANASRAKSHA_SECRET_KEY = "<at least 32 random characters>"
$env:MANASRAKSHA_COUNSELLOR_USERNAME = "CNSL-DEMO-09"
$env:MANASRAKSHA_COUNSELLOR_PASSWORD = "<unique password, at least 12 characters>"
$env:MANASRAKSHA_DISTRICT_USERNAME = "DIST-DEMO-04"
$env:MANASRAKSHA_DISTRICT_PASSWORD = "<different unique password, at least 12 characters>"
$env:MANASRAKSHA_DEMO_VICTIM_PASSWORD = "<different unique password, at least 12 characters>"

.\venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The sample environment names/password placeholders are described in
`.env.example`; that file is a template and is not loaded automatically. The
database defaults to `manasraksha_demo.db` beside the backend source. Set
`MANASRAKSHA_DB_PATH` before startup to use another persistent SQLite file.
For local development, Firestore credentials can be supplied through
`FIREBASE_SERVICE_ACCOUNT_JSON`, `GOOGLE_APPLICATION_CREDENTIALS`, or the
default local path `backend/secrets/firebase-service-account.json`; never
commit the service-account file. To deploy without Google Cloud Console, create
or select the project in Firebase Console and generate a key from
**Project settings → Service accounts → Firebase Admin SDK**. Store the key
privately in Render as `FIREBASE_SERVICE_ACCOUNT_JSON` or as a Render Secret
File referenced by `GOOGLE_APPLICATION_CREDENTIALS`. Set `FIREBASE_PROJECT_ID`,
`MANASRAKSHA_PERSISTENCE=firestore`, and `MANASRAKSHA_CORS_ORIGINS` to the
deployed frontend origin.

Sign in at the frontend using the configured usernames/passwords. New victim
registration creates a distinct profile and account; save its displayed
`MR-ANON-...` username and the password chosen during registration.

## Verify persistence and roles

1. Start the API and frontend.
2. Register a victim with a unique password. Submit a check-in and support
   request, then refresh the page.
3. Stop and restart only the API with the same database path. Sign in as that
   victim and confirm their profile/check-ins/requests remain.
4. Sign in as the configured counsellor. Acknowledge an alert, update a
   follow-up, add a note, and update an intervention.
5. Sign in as the configured district user, view the overview, and generate a
   report snapshot.
6. Try an endpoint without a token and try loading another role's endpoint
   with the wrong role. Requests must return 401 and 403 respectively.
7. District overview data must contain only `trends`, `zones`, `services`, and
   `reports`.

The reset control in the victim portal now clears only the signed-in victim's
check-ins and support requests; it cannot reset other accounts or shared
district/counsellor data.

Run the synthetic database and API workflow tests from PowerShell:

```powershell
Set-Location .\backend
.\venv\Scripts\python.exe -m unittest discover -s tests -v
```

The tests use a temporary SQLite database and an isolated in-memory Firestore
test double. They exercise API workflows, role boundaries, validation failures,
audit-event privacy, Firestore-backed persistence, and restart-style reads.
