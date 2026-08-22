import cv2
import numpy as np

from segment_anything import SamPredictor

from app.ml.model_loader import sam_model

sam_predictor = SamPredictor(
    sam_model
)

def segment_aircraft(image_path: str, box: list, output_path: str):
    image = cv2.imread(
        image_path
    )

    if image is None:
        raise ValueError(
            "Unable to read image."
        )

    image_rgb = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2RGB
    )

    sam_predictor.set_image(
        image_rgb
    )

    sam_box = np.array(
        box,
        dtype=np.float32
    )

    masks, scores, logits = (
        sam_predictor.predict(
            box=sam_box,
            multimask_output=False
        )
    )

    mask = masks[0]

    segmented = np.zeros_like(
        image
    )

    segmented[mask] = image[mask]

    cv2.imwrite(
        output_path,
        segmented
    )

    return segmented