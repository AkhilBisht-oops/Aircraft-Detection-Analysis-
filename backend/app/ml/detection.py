from app.ml.model_loader import detection_model

def detect_aircraft(image):
    results = detection_model(
        image,
        verbose=False
    )

    detections = []

    for result in results:
        if result.boxes is None:
            continue

        for box in result.boxes:
            confidence = float(
                box.conf[0]
            )

            class_id = int(
                box.cls[0]
            )

            coordinates = (
                box.xyxy[0]
                .cpu()
                .numpy()
                .tolist()
            )

            class_name = (
                detection_model.names[
                    class_id
                ]
            )

            detections.append({
                "class_id": class_id,
                "class_name": class_name,
                "confidence": confidence,
                "box": coordinates
            })

    return detections