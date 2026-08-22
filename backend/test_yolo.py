from ultralytics import YOLO
import cv2


MODEL_PATH = "models/aircraft_type/best.pt"
IMAGE_PATH = "1214104_c98b663191_280.jpg"


# Load model
model = YOLO(MODEL_PATH)

print("\nModel loaded successfully")

print("\nTask:")
print(model.task)

print("\nClasses:")
print(model.names)


# Read image
image = cv2.imread(IMAGE_PATH)

if image is None:
    raise FileNotFoundError(
        f"Could not load image: {IMAGE_PATH}"
    )


# Run prediction
results = model(image)


for result in results:

    if result.boxes is None:
        continue

    for box in result.boxes:

        class_id = int(box.cls[0])

        confidence = float(box.conf[0])

        coordinates = (
            box.xyxy[0]
            .cpu()
            .numpy()
            .tolist()
        )

        print("\n--------------------")
        print(
            "Class:",
            model.names[class_id]
        )

        print(
            "Confidence:",
            confidence
        )

        print(
            "Bounding box:",
            coordinates
        )