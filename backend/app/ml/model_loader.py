import torch

from ultralytics import YOLO
from segment_anything import sam_model_registry

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Using device: {DEVICE}")

DETECTION_MODEL_PATH = (
    "models/detection/best.pt"
)

AIRLINE_MODEL_PATH = (
    "models/airline/best.pt"
)

AIRCRAFT_TYPE_MODEL_PATH = (
    "models/aircraft_type/best.pt"
)

SAM_CHECKPOINT_PATH = (
    "models/sam/sam_vit_h_4b8939.pth"
)

print("Loading aircraft detection model...")

detection_model = YOLO(
    DETECTION_MODEL_PATH
)

print("Loading airline classification model...")

airline_model = YOLO(
    AIRLINE_MODEL_PATH
)

print("Loading aircraft type model...")

aircraft_type_model = YOLO(
    AIRCRAFT_TYPE_MODEL_PATH
)

print("Loading SAM...")

sam_model = sam_model_registry["vit_h"](
    checkpoint=SAM_CHECKPOINT_PATH
)

sam_model.to(
    device=DEVICE
)

print("All models loaded successfully.")