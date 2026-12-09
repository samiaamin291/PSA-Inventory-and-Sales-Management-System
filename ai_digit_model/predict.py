"""Predict a digit from a small image of one handwritten number."""

import argparse
from pathlib import Path

import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "digit_cnn.keras"


def prepare_image(image_path: Path) -> np.ndarray:
    image = Image.open(image_path).convert("L")

    # MNIST uses light ink on a dark background. Invert typical paper photos.
    border_pixels = np.concatenate(
        [
            np.asarray(image)[0, :],
            np.asarray(image)[-1, :],
            np.asarray(image)[:, 0],
            np.asarray(image)[:, -1],
        ]
    )
    if float(border_pixels.mean()) > 127:
        image = ImageOps.invert(image)

    image.thumbnail((24, 24))
    canvas = Image.new("L", (28, 28), color=0)
    left = (28 - image.width) // 2
    top = (28 - image.height) // 2
    canvas.paste(image, (left, top))

    pixels = np.asarray(canvas, dtype="float32") / 255.0
    return pixels[None, ..., None]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path, help="Image containing one handwritten digit")
    args = parser.parse_args()

    if not args.image.is_file():
        parser.error(f"Image file not found: {args.image}")
    if not MODEL_PATH.is_file():
        parser.error("Model not found. Run `python train.py` first.")

    model = tf.keras.models.load_model(MODEL_PATH)
    probabilities = model.predict(prepare_image(args.image), verbose=0)[0]
    digit = int(np.argmax(probabilities))
    confidence = float(probabilities[digit])
    print(f"Prediction: {digit} (confidence {confidence:.1%})")


if __name__ == "__main__":
    main()
