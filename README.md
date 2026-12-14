# Aircraft detection and classification

Upload an aircraft photo to find the aircraft, isolate it from the background and predict its airline and aircraft type. The FastAPI service returns a bounding box, confidence scores and the segmented image path. The React dashboard lets signed-in users revisit their predictions.

| Input photo | SAM ViT-H output |
| --- | --- |
| ![Air India aircraft on a runway at night](backend/1214104_c98b663191_280.jpg) | ![The same aircraft isolated against a black background](backend/results/1214104_c98b663191_280_segmented.png) |

## How a prediction works

1. The [prediction route](backend/app/routes/predictions.py) authenticates the request, checks the upload type and size, and saves the image under a unique filename.
2. The [pipeline](backend/app/ml/pipeline.py) selects the highest-confidence YOLO detection. If several aircraft are visible, it analyzes only that aircraft.
3. [SAM ViT-H](backend/app/ml/segmentation.py) uses the bounding box to produce a mask. Two YOLO classifiers process the masked image independently, one for six airline classes and one for 14 aircraft types.
4. SQLAlchemy saves the labels, confidence scores and image paths in SQLite. The [history and dashboard routes](backend/app/routes/predictions_history.py) filter predictions by the signed-in user.

## Performance

A 10-run profile on an NVIDIA GeForce RTX 4050 Laptop GPU measured **2.11 seconds per image**. Segmentation accounted for about **96%** of that time.

| Pipeline stage | Mean latency over 10 runs |
| --- | ---: |
| Aircraft detection | 43.95 ms |
| SAM ViT-H segmentation | 2,018.02 ms |
| Airline classification | 23.38 ms |
| Aircraft type classification | 21.89 ms |
| **Total** | **2,107.24 ms** |

The separate FastAPI integration check recorded a **2.52-second** round trip for one prediction using the local test client. That measurement includes request handling and database work. See the [benchmark report](TEST_RESULTS.md) for the environment, separate five-run measurements and test results.

## Run locally

Use Python 3.11, Git and Node.js 20 or newer with npm. The commands below use PowerShell. Start from the repository root.

### 1. Prepare the models

The three YOLO checkpoints are in `backend/models/`. Download the **ViT-H** checkpoint from the [official Segment Anything model list](https://github.com/facebookresearch/segment-anything#model-checkpoints) and save it as `backend/models/sam/sam_vit_h_4b8939.pth`. Create the `sam` directory if needed.

The [model loader](backend/app/ml/model_loader.py) loads the checkpoints when the API starts. It selects CUDA when available and otherwise uses the CPU. For GPU support, install the appropriate [PyTorch build](https://pytorch.org/get-started/locally/) in the virtual environment before installing the remaining packages.

### 2. Start the API

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install torch torchvision ultralytics opencv-python numpy
.\.venv\Scripts\python.exe -m pip install fastapi uvicorn sqlalchemy "pydantic[email]>=2" python-multipart "python-jose[cryptography]" passlib "bcrypt<5" httpx
.\.venv\Scripts\python.exe -m pip install git+https://github.com/facebookresearch/segment-anything.git
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Keep the working directory set to `backend` so the relative paths for models, uploads and SQLite resolve correctly. Open the [interactive API docs](http://127.0.0.1:8000/docs) once startup finishes.

### 3. Start the dashboard

In a second terminal, start from the repository root.

```powershell
cd frontend
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000), create a local demo account and sign in. Upload the [sample photo](backend/1214104_c98b663191_280.jpg) and open the history page to see the saved prediction.

## API quick reference

| Method and path | Access | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | Public | Create an account with a name, email and password |
| `POST /api/auth/login` | Public | Exchange an email and password for a bearer token |
| `GET /api/users/me` | Signed in | Retrieve the current user |
| `POST /api/predict/` | Signed in | Analyze a JPEG or PNG up to 10 MiB in the multipart field `image` |
| `GET /api/predictions/history` | Signed in | List the user's predictions |
| `GET /api/predictions/dashboard` | Signed in | Get prediction totals and average confidence |
| `GET /api/admin/dashboard` | Admin | View aggregate statistics |
| `GET /api/admin/users` | Admin | List users |
| `GET /api/admin/predictions` | Admin | List predictions across users |

To try a request in the API docs, register and log in, copy the returned `access_token` into **Authorize**, then submit the sample photo to `POST /api/predict/`. A successful response includes `prediction_id` and a `result` object with the detection, airline, aircraft type and segmented image path.

Use non-sensitive sample images and disposable accounts for local development. The application serves uploaded and processed images as static files. Before hosting it publicly, restrict access to those files, use a fresh database and configure a private signing key outside the source tree.

## Verification

From `backend`, run `.\.venv\Scripts\python.exe test_suite.py` with the checkpoints in place. The [backend suite](backend/test_suite.py) checks model loading, image utilities, inference timing, authentication and prediction history. Its API checks use a temporary SQLite database.

From `frontend`, run `npm test -- --watchAll=false` for the [React flow tests](frontend/src/AppFlow.test.js) and `npm run build` to verify the production build.
