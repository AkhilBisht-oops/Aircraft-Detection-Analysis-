import cv2

from app.ml.detection import detect_aircraft
from app.ml.airline import classify_airline
from app.ml.aircraft_type import classify_aircraft_type
from app.ml.segmentation import segment_aircraft


def run_aircraft_pipeline(image_path: str, segmented_path: str):
    image = cv2.imread(
        image_path
    )

    if image is None:
        raise ValueError(
            "Unable to read image."
        )

    detections = detect_aircraft(
        image
    )

    if not detections:
        raise ValueError(
            "No aircraft detected."
        )

    detection = max(
        detections,
        key=lambda x: x["confidence"]
    )

    segmented_image = segment_aircraft(
        image_path=image_path,
        box=detection["box"],
        output_path=segmented_path
    )

    airline = classify_airline(
        segmented_image
    )

    aircraft_type = (
        classify_aircraft_type(
            segmented_image
        )
    )

    return {
        "aircraft_detected": True,
        "detection": {
            "class": detection["class_name"],
            "confidence": detection["confidence"],
            "box": detection["box"]
        },
        "airline": airline,
        "aircraft_type": aircraft_type,
        "segmented_image": segmented_path
    }