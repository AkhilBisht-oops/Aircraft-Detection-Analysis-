from pathlib import Path

from app.ml.pipeline import (
    run_aircraft_pipeline
)


IMAGE_PATH = "1214104_c98b663191_280.jpg"

OUTPUT_PATH = (
    "results/1214104_c98b663191_280_segmented.png"
)


Path("results").mkdir(
    exist_ok=True
)


result = run_aircraft_pipeline(
    image_path=IMAGE_PATH,
    segmented_path=OUTPUT_PATH
)


print("\n==============================")
print("AIRCRAFT ANALYSIS RESULT")
print("==============================")


print("\nDetection:")
print(
    result["detection"]
)


print("\nAirline:")
print(
    result["airline"]
)


print("\nAircraft Type:")
print(
    result["aircraft_type"]
)


print("\nSegmented Image:")
print(
    result["segmented_image"]
)