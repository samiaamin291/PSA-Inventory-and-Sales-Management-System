# Handwritten Digit CNN

A small convolutional neural network that learns to recognize handwritten digits from the MNIST dataset. It trains locally and does not send your images anywhere.

## Setup on Windows

From this folder, install Python 3.10–3.12 if it is not already installed, then run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## Train

```powershell
python train.py
```

The first run downloads MNIST. Training evaluates the model on the held-out test set and saves it to `models/digit_cnn.keras`.

## Predict a digit from an image

Use an image containing one large digit, preferably dark ink on light paper:

```powershell
python predict.py .\my-digit.png
```

The prediction is a guess, not a guarantee. The model is trained on MNIST, so it works best with a single centered digit similar to the dataset.
