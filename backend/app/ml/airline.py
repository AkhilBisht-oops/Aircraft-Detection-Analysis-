from app.ml.model_loader import airline_model

def classify_airline(image):
    results = airline_model(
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
            airline_model.names[
                class_id
            ]
        )

        best_result = {
            "class_id": class_id,
            "class_name": class_name,
            "confidence": confidence
        }

    return best_result