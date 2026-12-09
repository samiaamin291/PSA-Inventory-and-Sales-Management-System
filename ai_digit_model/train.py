"""Train a small CNN to recognize handwritten digits from MNIST."""

from pathlib import Path

import tensorflow as tf


ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "digit_cnn.keras"


def build_model() -> tf.keras.Model:
    model = tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(28, 28, 1)),
            tf.keras.layers.Conv2D(32, kernel_size=3, activation="relu"),
            tf.keras.layers.MaxPooling2D(pool_size=2),
            tf.keras.layers.Conv2D(64, kernel_size=3, activation="relu"),
            tf.keras.layers.MaxPooling2D(pool_size=2),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(128, activation="relu"),
            tf.keras.layers.Dropout(0.25),
            tf.keras.layers.Dense(10, activation="softmax"),
        ]
    )
    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def main() -> None:
    tf.keras.utils.set_random_seed(42)
    (train_images, train_labels), (test_images, test_labels) = (
        tf.keras.datasets.mnist.load_data()
    )

    train_images = train_images.astype("float32")[..., None] / 255.0
    test_images = test_images.astype("float32")[..., None] / 255.0

    model = build_model()
    model.fit(
        train_images,
        train_labels,
        epochs=5,
        batch_size=128,
        validation_split=0.1,
        verbose=2,
    )

    loss, accuracy = model.evaluate(test_images, test_labels, verbose=0)
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    model.save(MODEL_PATH)
    print(f"Test accuracy: {accuracy:.1%} (loss {loss:.4f})")
    print(f"Saved model to: {MODEL_PATH}")


if __name__ == "__main__":
    main()
