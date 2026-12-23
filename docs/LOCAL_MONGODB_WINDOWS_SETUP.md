# Local MongoDB Community Server — Windows Setup Guide (PowerShell 5.1)

**Project:** `E:\PROJECTS\CDSIMA`  
**Target URI:** `mongodb://127.0.0.1:27017/cdsima?replicaSet=rs0`  
**Test URI:** `mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0`

> [!IMPORTANT]
> Do **not** modify Windows services, `mongod.cfg`, or data directories until you have verified which data directory contains your active MongoDB data and backed it up.

---

## 1. Detected Local Paths (Audit 2026-12-23)

| Component | Detected Path | Notes |
|---|---|---|
| `mongod.exe` | `E:\MongoDB\Server\9.0\bin\mongod.exe` | MongoDB Community Server 9.0 |
| `mongod.cfg` | `E:\MongoDB\Server\9.0\bin\mongod.cfg` | `bindIp: 127.0.0.1`, `port: 27017`, `dbPath: C:\Program Files\MongoDB\Server\9.0\data`, `#replication:` commented out |
| `E:\MongoDB\Server\9.0\data` | Present | Contains WiredTiger data files |
| `C:\Program Files\MongoDB\Server\9.0\data` | Present | Contains only `_tmp` and `WiredTiger.lock` |
| `mongosh.exe` | `C:\Users\HP\AppData\Local\Programs\mongosh\mongosh.exe` | MongoDB Shell |

---

## 2. Check `mongod.exe`, `mongosh.exe`, and the Windows Service

Run in **Windows PowerShell 5.1** (as Administrator only if checking service configuration fails):

```powershell
& 'E:\MongoDB\Server\9.0\bin\mongod.exe' --version
& 'C:\Users\HP\AppData\Local\Programs\mongosh\mongosh.exe' --version
Get-Service -Name '*mongo*' -ErrorAction SilentlyContinue | Format-Table Name, Status, StartType -AutoSize
Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
```

---

## 3. Configure a Single-Node Replica Set (`rs0`) — **Requires Administrator**

CDSIMA uses **MongoDB multi-document transactions** (e.g., password change + session revocation, mock-test submission + result creation, PIQ finalization + revision snapshot, admin CMS + audit log). **Transactions require a replica set**, even on a single local machine.

1. Back up `E:\MongoDB\Server\9.0\bin\mongod.cfg` before editing:
   ```powershell
   Copy-Item 'E:\MongoDB\Server\9.0\bin\mongod.cfg' 'E:\MongoDB\Server\9.0\bin\mongod.cfg.bak'
   ```
2. Verify that `storage.dbPath` points to your intended data directory (e.g., `E:\MongoDB\Server\9.0\data` if that holds your data) and keep `net.bindIp` strictly bound to `127.0.0.1`.
3. Uncomment and set the `replication` section in `mongod.cfg`:
   ```yaml
   net:
     port: 27017
     bindIp: 127.0.0.1

   replication:
     replSetName: rs0
   ```
4. Restart the MongoDB Windows service (if installed; replace `<ServiceName>` with the exact name from `Get-Service`):
   ```powershell
   Restart-Service -Name '<ServiceName>'
   ```
   *(If no Windows service is registered, launch `mongod.exe` manually in a dedicated window bound to localhost:)*
   ```powershell
   & 'E:\MongoDB\Server\9.0\bin\mongod.exe' --config 'E:\MongoDB\Server\9.0\bin\mongod.cfg'
   ```

---

## 4. Initialize the Replica Set (`rs0`) & Verify Health

Run once in PowerShell 5.1:

```powershell
& 'C:\Users\HP\AppData\Local\Programs\mongosh\mongosh.exe' 'mongodb://127.0.0.1:27017' --eval "rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: '127.0.0.1:27017' }] })"
```

Verify replica-set status (look for `myState: 1` / `PRIMARY`):

```powershell
& 'C:\Users\HP\AppData\Local\Programs\mongosh\mongosh.exe' 'mongodb://127.0.0.1:27017/?replicaSet=rs0' --eval "rs.status().members.map(m => ({ name: m.name, stateStr: m.stateStr }))"
```

---

## 5. Create `.env` & Initialize CDSIMA Indexes

1. Copy `.env.example` to `.env` in `E:\PROJECTS\CDSIMA` (do **not** commit real secrets):
   ```powershell
   Copy-Item 'E:\PROJECTS\CDSIMA\.env.example' 'E:\PROJECTS\CDSIMA\.env'
   ```
2. Generate a strong random `SESSION_SECRET` (32+ characters) and set it in `.env`:
   ```powershell
   $bytes = New-Object byte[] 32
   [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   ```
3. Ensure `E:\PROJECTS\CDSIMA\.env` contains:
   ```env
   NODE_ENV=development
   PORT=4000
   WEB_ORIGIN=http://localhost:5173
   MONGODB_URI=mongodb://127.0.0.1:27017/cdsima?replicaSet=rs0
   TEST_MONGODB_URI=mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0
   SESSION_SECRET=<your-generated-32+-char-secret>
   ```
4. Initialize all 48 collection indexes (MongoDB creates the `cdsima` database automatically when the first collection/index is written):
   ```powershell
   $env:Path = "E:\nodejs;$env:Path"
   Set-Location -LiteralPath 'E:\PROJECTS\CDSIMA'
   npm run db:init-indexes
   ```

---

## 6. Start the API and Frontend

```powershell
$env:Path = "E:\nodejs;$env:Path"
Set-Location -LiteralPath 'E:\PROJECTS\CDSIMA'
npm run dev
```

Verify health endpoint:

```powershell
Invoke-RestMethod -Uri 'http://localhost:4000/api/health'
```

Expected response when MongoDB is connected:
```json
{ "status": "ok", "service": "cds-warrior-academy-api", "db": "connected", "timestamp": "..." }
```

---

## 7. Troubleshooting

| Symptom | Cause / Fix |
|---|---|
| `MongoServerSelectionError` | `mongod.exe` is not running or not listening on `127.0.0.1:27017`. |
| `Transaction numbers are only allowed on a replica set member or mongos` | `replication.replSetName: rs0` is missing or `rs.initiate()` was not run. |
| `GET /api/health` returns `503` `disconnected` | Check `MONGODB_URI` in `.env`, replica set status, and `mongod.log`. |
| Wrong data directory mounted | Compare `storage.dbPath` in `E:\MongoDB\Server\9.0\bin\mongod.cfg` against `E:\MongoDB\Server\9.0\data` vs `C:\Program Files\MongoDB\Server\9.0\data`. |
| Public network exposure | Always keep `bindIp: 127.0.0.1` for local development. |


---

## Verified Dedicated CDSIMA Setup (2026-12-23)

CDSIMA uses an isolated MongoDB 9.0.4 instance under `E:\MongoDB\CDSIMA\` (leaving the existing `E:\MongoDB\Server\9.0\data` and its verified backup untouched):

- **Config:** `E:\MongoDB\CDSIMA\mongod.cdsima.cfg` (`bindIp: 127.0.0.1`, `port: 27017`, `replSetName: rs0`)
- **Data:** `E:\MongoDB\CDSIMA\data`
- **Log:** `E:\MongoDB\CDSIMA\log\mongod.cdsima.log`
- **Databases:** `cdsima` (`48` collections, `123` indexes) and `cdsima_test` (integration tests)

### Register Permanent Windows Service (Optional — Run Once as Administrator)

```powershell
# Stop any manually launched mongod.exe on 27017 first, then run in elevated PowerShell 5.1:
& 'E:\MongoDB\Server\9.0\bin\mongod.exe' --config 'E:\MongoDB\CDSIMA\mongod.cdsima.cfg' --install --serviceName 'MongoDB-CDSIMA' --serviceDisplayName 'MongoDB CDSIMA (rs0)'
Start-Service -Name 'MongoDB-CDSIMA'
```

### Run Live Integration Tests

```powershell
$env:Path = "E:\nodejs;$env:Path"
Set-Location -LiteralPath 'E:\PROJECTS\CDSIMA'
npm run test:integration
```
