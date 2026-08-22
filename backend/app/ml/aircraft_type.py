from app.ml.model_loader import aircraft_type_model

def classify_aircraft_type(image):
    results = aircraft_type_model(
        image,
        verbose=False
    )

    best_result = None

    for result in results:
        if result.probs is None:
            continue

        class_id = int(
            result.probs.top1
        )

        confidence = float(
            result.probs.top1conf
        )

        class_name = (
            aircraft_type_model.names[
                class_id
            ]
        )

        best_result = {
            "class_id": class_id,
            "class_name": class_name,
            "confidence": confidence
        }

    return best_result