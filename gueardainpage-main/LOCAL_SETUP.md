# 🛠️ Run Digital Guardian on Your Laptop in PyCharm

This guide assumes you have **3 separate projects** to work with:
1. **`dg-flask-backend/`** (your original Flask API — `dg_main.py` etc.) — **OPTIONAL**
2. **`dg-expo-app/`** (your Expo React Native mobile app)
3. **`dg-admin/`** (this project — FastAPI backend + React admin frontend)

You **do NOT need to run the Flask backend** if you point the mobile app to the FastAPI backend in this project. We'll use only **#2 and #3**.

---

## 🧰 One-time install (do this once on your laptop)

| Tool | Why | Download |
|---|---|---|
| **PyCharm Community** (free) | IDE | https://www.jetbrains.com/pycharm/download |
| **Python 3.11+** | Backend runtime | https://python.org |
| **Node.js 18+ LTS** | Frontend runtime | https://nodejs.org |
| **Yarn** | Frontend package manager | After installing Node.js: `npm install -g yarn` |
| **MongoDB Community** | Database | https://www.mongodb.com/try/download/community (also install **MongoDB Compass** for a GUI) |
| **Expo CLI** (if running mobile app) | Mobile dev | `npm install -g expo-cli` |

> **Verify everything is installed**, run in a terminal:
> ```bash
> python --version    # should print 3.11.x or higher
> node --version      # should print v18.x or higher
> yarn --version      # should print 1.x or 4.x
> mongod --version    # should print v6.x or higher
> ```

---

## 📥 Step 1 — Get the code onto your laptop

### Option A — From GitHub (recommended)
In the Emergent chat panel, click **"Save to GitHub"** → authorize → pick a repo name (e.g., `dg-admin`).
Then on your laptop:
```bash
cd ~/Documents          # or wherever you keep projects
git clone https://github.com/<your-username>/dg-admin.git
cd dg-admin
```

### Option B — Download the zip
If GitHub isn't available, download the project zip from Emergent and extract it to `~/Documents/dg-admin`.

---

## 📂 Step 2 — Organize your 3 projects

Create one parent folder to hold everything:
```
~/Documents/digital-guardian-system/
├── dg-flask-backend/        # (optional — your original Flask)
├── dg-expo-app/             # your Expo mobile app
└── dg-admin/                # this project — backend + frontend
    ├── backend/             # FastAPI
    └── frontend/            # React admin UI
```

Move your existing projects into this parent folder. Makes it easier to navigate.

---

## 🔧 Step 3 — Open the admin project in PyCharm

1. Launch **PyCharm**
2. **File → Open** → select `~/Documents/digital-guardian-system/dg-admin/`
3. PyCharm will detect the project. If it asks "Trust project?" → click **Trust**

### 3a. Configure Python interpreter for the backend

1. **File → Settings** (Ctrl+Alt+S) — or **PyCharm → Preferences** on Mac
2. **Project: dg-admin → Python Interpreter**
3. Click the gear icon → **Add Interpreter → Add Local Interpreter**
4. Select **Virtualenv Environment → New**
5. Location: `~/Documents/digital-guardian-system/dg-admin/backend/venv`
6. Base interpreter: pick your Python 3.11+
7. Click **OK**

PyCharm will create a `venv/` folder. Next:

### 3b. Install backend dependencies

Open PyCharm's **Terminal** (View → Tool Windows → Terminal) — make sure it shows `(venv)` at the start of the prompt.

```bash
cd backend
pip install -r requirements.txt
```

### 3c. Verify backend `.env`

Open `backend/.env` (you may have to set "Show hidden files" in PyCharm's project view).
It must contain:
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="digital_guardian"
CORS_ORIGINS="*"
JWT_SECRET="dg_2c7e6b4a9f1d8e3b5a0c4f7e2d9b8a6c"
ADMIN_EMAIL="admin@digitalguardian.com"
ADMIN_PASSWORD="admin123"
```

### 3d. Configure frontend `.env`

Open `frontend/.env` — change the backend URL to point at your local machine:
```
REACT_APP_BACKEND_URL=http://localhost:8001
WDS_SOCKET_PORT=443
```

---

## ▶️ Step 4 — Start everything (in this exact order)

### 4a. Start MongoDB

Open a terminal (outside PyCharm is fine) and run:
```bash
# Mac (if installed via Homebrew):
brew services start mongodb-community

# Linux:
sudo systemctl start mongod

# Windows: MongoDB usually runs as a service after install — verify in Services.msc
# Or run manually: "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

Verify with:
```bash
mongosh --eval "db.runCommand({ping:1})"
# should print {ok: 1}
```

### 4b. Start the FastAPI backend (Terminal #1 in PyCharm)

In PyCharm's **Terminal** (with venv active):
```bash
cd backend
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

You'll see:
```
INFO:     Started server process
INFO:dg:Digital Guardian backend ready
```

✅ Open browser: `http://localhost:8001/api/zones` → you should see the polygon zones JSON.

### 4c. Start the React frontend (Terminal #2 in PyCharm)

Click the **`+`** button in the Terminal panel to open a second terminal. Then:
```bash
cd frontend
yarn install         # only first time
yarn start
```

After ~30 seconds, browser opens at `http://localhost:3000` → login page.

✅ Login: `admin@digitalguardian.com` / `admin123`

---

## 📱 Step 5 — Connect your Expo mobile app

1. Open your **dg-expo-app** in a separate PyCharm window (or another IDE — VSCode is also fine for JS).
2. Run it: `yarn install` then `yarn start` (or `npx expo start`)
3. On your phone, open the Expo Go app and scan the QR code.
4. In your app, open the in-app **Settings** screen (the one that has the ngrok URL field).
5. Paste your laptop's IP address with port 8001:
   - Find your IP: `ipconfig` (Windows) or `ifconfig | grep inet` (Mac/Linux)
   - Format it like: `http://192.168.1.42:8001` (replace with YOUR IP)
6. Save / Apply.

**⚠️ Important**: your phone and laptop must be on the **same Wi-Fi network**.

7. In your app: register → walk into RED zone → hit SOS → admin browser tab lights up with toasts. 🎯

---

## 🎬 Step 6 — Show the examiner

Run all 3 things on your laptop:
- ✅ MongoDB (background service)
- ✅ FastAPI backend on port 8001
- ✅ React admin on port 3000

Then **either**:
- **(a)** Show the examiner directly on your laptop screen — open `http://localhost:3000`, login, demo each page, trigger an SOS from your phone
- **(b)** If the examiner is remote, expose your laptop's port 3000 with **ngrok**:
  ```bash
  ngrok http 3000
  ```
  Send the `https://xxxxx.ngrok-free.app` URL — they open it in their browser, you walk them through it on a video call.

---

## 🐛 Troubleshooting

| Problem | Fix |
|---|---|
| `pip install` fails on `bcrypt` or `scikit-learn` | Install Microsoft C++ Build Tools (Windows) or Xcode CLI (Mac): `xcode-select --install` |
| Backend says "MongoServerSelectionError" | MongoDB is not running. Start it (see Step 4a). |
| Frontend says "Network Error" on login | Check `frontend/.env` has `REACT_APP_BACKEND_URL=http://localhost:8001`. Restart `yarn start` after editing `.env`. |
| Expo app says "Network request failed" | Phone and laptop not on same Wi-Fi, OR firewall blocks port 8001. On Windows, allow Python through the firewall when prompted. |
| Can't login with seeded admin | The seed only runs on the FIRST start with empty MongoDB. If you've messed with the DB: `mongosh digital_guardian --eval 'db.admins.drop()'` then restart backend. |
| Browser console shows CORS error | Backend `.env` has `CORS_ORIGINS="*"` — restart backend after any `.env` change. |

---

## 🎯 What to demo to the examiner (5-min script)

1. **Login page** → show the split-design with Google option
2. **Dashboard** → dark tactical view, polygon zones, live tourist + SOS counts
3. **Map View** → search `CITY-2009` (Karan Verma) → flies into RED zone → drawer shows live profile + trail
4. **From phone** (or curl): trigger an SOS → toast pops up on admin within 1 second
5. **SOS Alerts page** → see the new alert → click Dispatch → it disappears
6. **History Log** → the resolved SOS is now logged with officer name
7. **Anomalies page** → AI detected pattern + zone breach entries
8. **Reports** → charts + downloadable demo reports
9. **Settings** → tabs, profile, security

---

## ❓ FAQ

**Do I still need ngrok?**
Only if the examiner is remote and you want to share your local laptop URL with them. Otherwise no.

**Do I still need to run the Flask backend?**
No. The FastAPI in this project is the deployment of your Flask code (same logic, same endpoints, same anomaly engine). Keep your Flask files for your project report / submission as the original Python code you wrote.

**My MongoDB is empty — how do I get the demo tourists/units back?**
Just restart the backend (`Ctrl+C` then `uvicorn ...` again). The `seed_data()` function auto-populates 12 tourists + 8 units + 8 history entries the first time it sees an empty database.

**Can I change the polygon zones to different coordinates?**
Yes — edit `ZONES` near the top of `backend/server.py`, restart backend, and the new polygons appear on the map automatically.
