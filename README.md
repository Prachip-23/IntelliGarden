# IntelliGarden
AI-Powered Home Gardening Assistant

AI-powered home gardening assistant: diagnose plant problems from a photo, get weather-aware care advice,
chat with a plant assistant, and keep your garden on schedule. Built from the project report and the
`Full_Final_*` DFD / use-case diagrams (including the Admin module).

```
intelligarden/
├─ web/          Next.js 14 (App Router) + TypeScript + Tailwind + MongoDB (Mongoose)
├─ ml-service/   FastAPI + PyTorch MobileNetV3-Large (plant & disease classifier)
└─ docker-compose.yml
```

## What you get (mapped to the Level 1 DFD)

| Process | Where |
|---|---|
| 1.0 Authentication | `/login`, `/register`, JWT in an httpOnly cookie, bcrypt passwords |
| 2.0 Profile | `/profile`: name, city (geocoded for weather), password |
| 3.0 Plant intelligence | `src/lib/diagnose.ts`, `src/lib/knowledge.ts`, `src/lib/weather.ts` |
| 4.0 Plant Doctor | `/doctor` → `/api/diagnose` → `ml-service /predict` |
| 5.0 AI Assistant | `/assistant` → `/api/assistant` (context → LLM → store → reply) |
| 6.0 Weather advice | Open-Meteo (no API key), used on the dashboard, care guide, reminders, assistant |
| 7.0 Care guide / library | `/library`, `/library/[slug]`, `/care` |
| 8.0 My Garden | `/garden` (adding a plant creates starter reminders) |
| 9.0 Smart reminders | `/reminders` (repeat schedules, rain hints on watering tasks) |
| 10.0 Dashboard | `/dashboard` |
| 11.0 Admin | `/admin`: stats, users, plant library, AI knowledge, diagnosis records |

## Run it locally

Requirements: Node 20+, MongoDB 6+ (local or Atlas), Python 3.10+.

```bash
# 1. Web app
cd web
cp .env.example .env.local        # set JWT_SECRET and MONGODB_URI
npm install
npm run seed                      # plants, knowledge base, admin account
npm run dev                       # http://localhost:3000

# 2. ML service (separate terminal)
cd ml-service
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
ML_MOCK=1 uvicorn app:app --port 8000     # demo mode, see below
```

Log in as the admin created by the seed script (`ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local`) and
change the password. Everyone who registers through the site is a normal user; promote users in Admin → Users.

### The ML model

The Plant Doctor needs trained weights, which are not included (they come from a dataset, not from code).

1. Download PlantVillage, e.g. the Kaggle "New Plant Diseases Dataset (Augmented)" (folders like `Tomato___Late_blight`).
2. `cd ml-service && python train.py --data /path/to/dataset --epochs 5`
   (CPU works but is slow; a GPU or Colab is much faster). This writes `models/plant_model.pth`.
3. Restart the service without `ML_MOCK`. Check `http://localhost:8000/health` shows `"model_loaded": true`.

`ML_MOCK=1` returns deterministic **placeholder** results, labelled "Demo mode" in the UI, so you can try the
whole app before training. Never use it for real diagnoses. Results below `ML_MIN_CONFIDENCE` (default 0.6)
are shown as "Not sure" instead of a diagnosis.

### The AI assistant

Set `ANTHROPIC_API_KEY` in `web/.env.local` to enable LLM answers (`LLM_MODEL` is configurable).
Without a key the assistant still works: it answers from the plant library and your weather, and says so.
`src/lib/llm.ts` is the only file to change to use another provider.

### Docker

```bash
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
docker compose up --build
docker compose exec web npm run seed
```

## Where this differs from the diagrams (update the report to match, or tell me to change the code)

1. **Assistant history** is stored in its own `AssistantChat` collection, not in the Diagnosis data store (D4),
   so general Q&A doesn't mix with diagnosis records.
2. **Plant Doctor 4.3 / 4.4**: identification and disease detection happen in a single model pass in the ML
   service, so the code has one "predict" step rather than two.
3. **Assistant input** is text only (with an optional "ask about this plant" selector). Photos go through Plant Doctor;
   the assistant sees your recent diagnoses as context.
4. **Image storage** is the local `storage/` folder (swap `src/app/api/diagnose/route.ts` for S3/Cloudinary if needed).

## Verification status

Verified here: TypeScript type-check and production build pass; server routing and auth guards, validation
and DB-down errors respond correctly; the ML service passes its tests in mock mode; all 25 PlantVillage
disease labels map to seeded plant data; JWT signing works.

**Not verified here:** runs against a live MongoDB, the real weather/LLM APIs, a trained model, and the
Docker build (none were available in the build environment). Expect to fix small things on first run.

## Security notes
- Set a strong `JWT_SECRET`; set `COOKIE_SECURE=true` behind HTTPS.
- Change the seeded admin password immediately.
- Uploads are limited to JPG/PNG/WebP up to 8 MB; images are only served to their owner or an admin.
