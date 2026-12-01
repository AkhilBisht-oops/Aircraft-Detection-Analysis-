# Aircraft AI — Test Suite & Performance Results

## Test Suites Included

### 1. Backend Test Suite ([backend/test_suite.py](backend/test_suite.py))
Replaces the previous standalone scripts (`backend/test_yolo.py`, `backend/test_pipeline.py`) with a unified `unittest` suite covering:
- **ML Model Verification**: Confirms CUDA/CPU device detection and task/class schemas for all 4 models (`detection`: 1 class, `airline`: 6 classes, `aircraft_type`: 14 classes, `sam_vit_h`).
- **Image Utility Unit Tests**: Validates `crop_aircraft` bounding box cropping, boundary clamping, and invalid/empty box handling.
- **Per-Stage ML Performance Benchmark**: Measures warmed latency across Detection (YOLO), Segmentation (SAM ViT-H), Airline Classification (YOLO-cls), Aircraft Type Classification (YOLO-cls), and end-to-end FPS.
- **FastAPI Endpoint Integration Tests**: Uses `fastapi.testclient.TestClient` against an isolated temporary SQLite database (leaving `backend/aircraft.db`, `uploads/`, and `results/` clean) to verify:
  - `GET /`
  - `POST /api/auth/register` (valid user, duplicate email `400`, invalid email `422`)
  - `POST /api/auth/login` (valid login, invalid password `401`)
  - `GET /api/users/me` (authenticated `200`, unauthenticated `401`)
  - `POST /api/predict/` (valid aircraft JPG `200`, invalid MIME `400`, blank image `400`)
  - `GET /api/predictions/dashboard` and `GET /api/predictions/history`
  - `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/predictions` (enforces `403` for non-admin users)

Run command (from `backend/`):
```powershell
python test_suite.py
```

### 2. Frontend Test Suite ([frontend/src/AppFlow.test.js](frontend/src/AppFlow.test.js))
Replaces the default CRA boilerplate `frontend/src/App.test.js` with React Testing Library unit/component tests covering:
- `AuthContext` (`login`, `logout`, `localStorage` persistence)
- `ProtectedRoute` and `AdminRoute` redirects and access control
- `Login`, `Register`, `Dashboard`, `Analyze`, and `History` pages (API calls, validation, rendering)

*(Note: `react-router-dom` v7 subpath exports are mocked in `AppFlow.test.js` so Jest 27 bundled with `react-scripts` 5.0.1 runs cleanly without modifying `package.json`.)*

Run commands (from `frontend/`):
```powershell
npx eslint src
npm test -- --watchAll=false
npm run build
```

---

## Latest Test & Performance Results

Environment: `Python 3.11.15`, `PyTorch 2.11.0+cu128`, `NVIDIA GeForce RTX 4050 Laptop GPU` (CUDA).

| Suite / Stage | Result | Measured Performance |
|---|---|---|
| `backend/test_suite.py` (`7/7` tests) | **PASS** | `19.898 s` total test execution |
| — Aircraft Detection (YOLO) | **PASS** | `65.84 ms` mean (`43.95 ms` in 10-run profile) |
| — Segmentation (SAM ViT-H) | **PASS** | `1913.81 ms` mean (`2018.02 ms` in 10-run profile) — ~93–96% of E2E runtime |
| — Airline Classification (YOLO-cls) | **PASS** | `33.97 ms` mean (`23.38 ms` in 10-run profile) |
| — Aircraft Type Classification (YOLO-cls) | **PASS** | `38.33 ms` mean (`21.89 ms` in 10-run profile) |
| — Warmed E2E Pipeline | **PASS** | `2051.95 ms` (`0.49 FPS`) in suite; `2107.24 ms` (`0.47 FPS`) in 10-run profile |
| — `pipeline.py` top-level 30-iter benchmark | **PASS** | `2179.04 ms/image` (`0.46 FPS`) |
| — `POST /api/predict/` HTTP round-trip | **PASS** | `2518.36 ms` |
| `frontend/src/AppFlow.test.js` (`8/8` tests) | **PASS** | `8.138 s` (`5.48 s` suite time) |
| `frontend` ESLint (`eslint src`) | **PASS** | `0` errors, `0` warnings |
| `frontend` Production Build (`npm run build`) | **PASS** | `main.fc9d0b68.js` (`96.28 kB` gzip), `main.5ebefe32.css` (`2.41 kB` gzip) |
