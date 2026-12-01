"""Comprehensive backend test suite for Aircraft AI.

Covers:
1. ML model loading and metadata verification (detection, SAM, airline, aircraft type).
2. Per-stage ML inference latency and throughput benchmarking on GPU/CPU.
3. Utility unit tests (crop_aircraft).
4. FastAPI endpoint tests (auth, user, prediction, history, dashboard, admin)
   using an isolated temporary SQLite database.
"""

import os
import statistics
import sys
import tempfile
import time
import unittest
from pathlib import Path

import cv2
import numpy as np
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

BACKEND_DIR = Path(__file__).resolve().parent
os.chdir(BACKEND_DIR)
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.ml.aircraft_type import classify_aircraft_type  # noqa: E402
from app.ml.airline import classify_airline  # noqa: E402
from app.ml.detection import detect_aircraft  # noqa: E402
from app.ml.model_loader import (  # noqa: E402
    DEVICE,
    aircraft_type_model,
    airline_model,
    detection_model,
    sam_model,
)
from app.ml.segmentation import segment_aircraft  # noqa: E402
from app.ml.utils import crop_aircraft  # noqa: E402
from app.models.user import User  # noqa: E402

SAMPLE_IMAGE = BACKEND_DIR / "1214104_c98b663191_280.jpg"


class TestMLPipelineAndUtils(unittest.TestCase):
    """Tests for ML models, pipeline stages, performance, and image utilities."""

    def test_models_loaded_with_expected_tasks_and_classes(self):
        self.assertIn(DEVICE, ("cuda", "cpu"))
        self.assertIsNotNone(sam_model)
        self.assertEqual(detection_model.task, "detect")
        self.assertEqual(detection_model.names, {0: "aircraft"})
        self.assertEqual(airline_model.task, "classify")
        self.assertEqual(len(airline_model.names), 6)
        self.assertEqual(aircraft_type_model.task, "classify")
        self.assertEqual(len(aircraft_type_model.names), 14)

    def test_crop_aircraft_valid_and_invalid_boxes(self):
        dummy = np.zeros((100, 120, 3), dtype=np.uint8)
        cropped = crop_aircraft(dummy, [10, 20, 60, 70])
        self.assertIsNotNone(cropped)
        self.assertEqual(cropped.shape, (50, 50, 3))

        # Clamped to image bounds
        clamped = crop_aircraft(dummy, [-10, -5, 200, 150])
        self.assertIsNotNone(clamped)
        self.assertEqual(clamped.shape, (100, 120, 3))

        # Inverted / empty box returns None
        self.assertIsNone(crop_aircraft(dummy, [50, 50, 10, 10]))
        self.assertIsNone(crop_aircraft(dummy, [20, 20, 20, 40]))

    def test_stage_inference_and_performance_benchmark(self):
        self.assertTrue(SAMPLE_IMAGE.exists(), f"Missing sample image: {SAMPLE_IMAGE}")
        image = cv2.imread(str(SAMPLE_IMAGE))
        self.assertIsNotNone(image)

        with tempfile.TemporaryDirectory() as tmp_dir:
            tmp_path = Path(tmp_dir)

            # Warmup
            dets = detect_aircraft(image)
            self.assertGreater(len(dets), 0)
            best = max(dets, key=lambda x: x["confidence"])
            warmup_seg = segment_aircraft(
                str(SAMPLE_IMAGE), best["box"], str(tmp_path / "warmup.png")
            )
            _ = classify_airline(warmup_seg)
            _ = classify_aircraft_type(warmup_seg)

            t_det, t_sam, t_air, t_type, t_total = [], [], [], [], []
            last_air = None
            last_type = None

            for idx in range(5):
                t0 = time.perf_counter()
                dets = detect_aircraft(image)
                best = max(dets, key=lambda x: x["confidence"])
                t1 = time.perf_counter()

                seg = segment_aircraft(
                    str(SAMPLE_IMAGE), best["box"], str(tmp_path / f"seg_{idx}.png")
                )
                t2 = time.perf_counter()

                last_air = classify_airline(seg)
                t3 = time.perf_counter()

                last_type = classify_aircraft_type(seg)
                t4 = time.perf_counter()

                t_det.append((t1 - t0) * 1000)
                t_sam.append((t2 - t1) * 1000)
                t_air.append((t3 - t2) * 1000)
                t_type.append((t4 - t3) * 1000)
                t_total.append((t4 - t0) * 1000)

            self.assertGreater(best["confidence"], 0.5)
            self.assertIsNotNone(last_air)
            self.assertIn("class_name", last_air)
            self.assertIsNotNone(last_type)
            self.assertIn("class_name", last_type)

            mean_total = statistics.mean(t_total)
            fps = 1000.0 / mean_total
            print(
                f"\n[PERF] Device={DEVICE} | "
                f"Det={statistics.mean(t_det):.2f}ms | "
                f"SAM={statistics.mean(t_sam):.2f}ms | "
                f"Airline={statistics.mean(t_air):.2f}ms | "
                f"Type={statistics.mean(t_type):.2f}ms | "
                f"E2E={mean_total:.2f}ms ({fps:.2f} FPS)"
            )


class TestFastAPIEndpoints(unittest.TestCase):
    """Integration tests for FastAPI auth, user, prediction, and admin routes."""

    @classmethod
    def setUpClass(cls):
        cls._tmp_dir = tempfile.TemporaryDirectory()
        cls._db_path = Path(cls._tmp_dir.name) / "test_aircraft.db"
        cls._engine = create_engine(
            f"sqlite:///{cls._db_path}", connect_args={"check_same_thread": False}
        )
        cls._TestingSession = sessionmaker(
            autocommit=False, autoflush=False, bind=cls._engine
        )
        Base.metadata.create_all(bind=cls._engine)

        def override_get_db():
            db = cls._TestingSession()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db
        cls.client = TestClient(app)
        cls._uploads_before = set(os.listdir(BACKEND_DIR / "uploads"))
        cls._results_before = set(os.listdir(BACKEND_DIR / "results"))

    @classmethod
    def tearDownClass(cls):
        app.dependency_overrides.clear()
        cls._engine.dispose()
        cls._tmp_dir.cleanup()

        for fn in set(os.listdir(BACKEND_DIR / "uploads")) - cls._uploads_before:
            (BACKEND_DIR / "uploads" / fn).unlink(missing_ok=True)
        for fn in set(os.listdir(BACKEND_DIR / "results")) - cls._results_before:
            (BACKEND_DIR / "results" / fn).unlink(missing_ok=True)

    def _register_and_login(self, name: str, email: str, password: str, make_admin: bool = False):
        reg = self.client.post(
            "/api/auth/register",
            json={"name": name, "email": email, "password": password},
        )
        self.assertEqual(reg.status_code, 200)

        if make_admin:
            with self._TestingSession() as db:
                user = db.query(User).filter(User.email == email).first()
                user.role = "admin"
                db.commit()

        login = self.client.post(
            "/api/auth/login",
            json={"email": email, "password": password},
        )
        self.assertEqual(login.status_code, 200)
        token = login.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    def test_01_root_endpoint(self):
        resp = self.client.get("/")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("message", resp.json())

    def test_02_auth_validation_and_login_flow(self):
        bad_email = self.client.post(
            "/api/auth/register",
            json={"name": "Bad", "email": "invalid-email", "password": "123"},
        )
        self.assertEqual(bad_email.status_code, 422)

        headers = self._register_and_login("User One", "user1@example.com", "pass123")
        dup = self.client.post(
            "/api/auth/register",
            json={"name": "User One", "email": "user1@example.com", "password": "pass123"},
        )
        self.assertEqual(dup.status_code, 400)

        wrong_pw = self.client.post(
            "/api/auth/login",
            json={"email": "user1@example.com", "password": "wrong"},
        )
        self.assertEqual(wrong_pw.status_code, 401)

        me_unauth = self.client.get("/api/users/me")
        self.assertEqual(me_unauth.status_code, 401)

        me_auth = self.client.get("/api/users/me", headers=headers)
        self.assertEqual(me_auth.status_code, 200)
        self.assertEqual(me_auth.json()["email"], "user1@example.com")

    def test_03_prediction_and_history_endpoints(self):
        user_headers = self._register_and_login("Pilot", "pilot@example.com", "pass123")

        empty_dash = self.client.get("/api/predictions/dashboard", headers=user_headers)
        self.assertEqual(empty_dash.status_code, 200)
        self.assertEqual(empty_dash.json()["total_predictions"], 0)

        bad_mime = self.client.post(
            "/api/predict/",
            headers=user_headers,
            files={"image": ("note.txt", b"not-an-image", "text/plain")},
        )
        self.assertEqual(bad_mime.status_code, 400)

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as blank_file:
            blank_path = Path(blank_file.name)
        try:
            cv2.imwrite(str(blank_path), np.zeros((200, 200, 3), dtype=np.uint8))
            with open(blank_path, "rb") as f:
                no_aircraft = self.client.post(
                    "/api/predict/",
                    headers=user_headers,
                    files={"image": ("blank.jpg", f, "image/jpeg")},
                )
            self.assertEqual(no_aircraft.status_code, 400)
        finally:
            blank_path.unlink(missing_ok=True)

        t0 = time.perf_counter()
        with open(SAMPLE_IMAGE, "rb") as f:
            pred = self.client.post(
                "/api/predict/",
                headers=user_headers,
                files={"image": ("aircraft.jpg", f, "image/jpeg")},
            )
        t1 = time.perf_counter()

        self.assertEqual(pred.status_code, 200)
        payload = pred.json()
        self.assertTrue(payload["result"]["aircraft_detected"])
        self.assertIn("airline", payload["result"])
        self.assertIn("aircraft_type", payload["result"])
        print(f"\n[API PERF] POST /api/predict/ round-trip: {(t1 - t0) * 1000:.2f} ms")

        dash = self.client.get("/api/predictions/dashboard", headers=user_headers)
        self.assertEqual(dash.status_code, 200)
        self.assertEqual(dash.json()["total_predictions"], 1)

        hist = self.client.get("/api/predictions/history", headers=user_headers)
        self.assertEqual(hist.status_code, 200)
        self.assertEqual(len(hist.json()["predictions"]), 1)

    def test_04_admin_authorization_and_endpoints(self):
        user_headers = self._register_and_login("Regular", "regular@example.com", "pass123")
        forbidden = self.client.get("/api/admin/dashboard", headers=user_headers)
        self.assertEqual(forbidden.status_code, 403)

        admin_headers = self._register_and_login(
            "Admin", "admin@example.com", "admin123", make_admin=True
        )
        dash = self.client.get("/api/admin/dashboard", headers=admin_headers)
        self.assertEqual(dash.status_code, 200)
        self.assertEqual(dash.json()["ai_model_status"], "online")

        users = self.client.get("/api/admin/users", headers=admin_headers)
        self.assertEqual(users.status_code, 200)
        self.assertGreaterEqual(len(users.json()["users"]), 2)

        preds = self.client.get("/api/admin/predictions", headers=admin_headers)
        self.assertEqual(preds.status_code, 200)


if __name__ == "__main__":
    unittest.main(verbosity=2)
