# 🌿 PlantCare AI

**An AI-powered plant health and gardening assistant.**

PlantCare AI is an intelligent plant health platform designed to make plant care more accessible through computer vision, machine learning and conversational assistance.

Initially envisioned as a personalized gardening companion for the project author's mother, the platform aims to help users identify plant diseases, understand plant health issues and receive practical treatment recommendations through an intuitive, mobile-first interface.

The long-term vision includes English and Hindi support, image-based diagnosis, voice interactions and personalized garden management.

---

## 🚀 Current Development Status

The project has progressed beyond its initial planning stage. Its custom machine learning pipeline and core prediction backend have been implemented.

| Component | Status |
|---|---|
| Dataset preparation | ✅ Implemented |
| Image preprocessing | ✅ Implemented |
| Custom CNN architecture | ✅ Implemented |
| Model training | ✅ Completed |
| Model evaluation | ✅ Completed |
| Inference pipeline | ✅ Implemented |
| FastAPI backend | ✅ Implemented |
| Image upload validation | ✅ Implemented |
| Pydantic response schemas | ✅ Implemented |
| Automated API testing | ✅ 11 tests passing |
| Frontend | 🔄 Planned |
| Database integration | 🔄 Planned |
| Gardening assistant | 🔄 Planned |
| Hindi translation | 🔄 Planned |
| Voice interactions | 🔄 Planned |
| Deployment | 🔄 Planned |

---

## 🧠 Machine Learning

The project uses a custom-built Convolutional Neural Network (CNN) developed using PyTorch.

Rather than relying on a pretrained classification model, the initial classifier was designed and trained from scratch.

### Dataset

The initial model uses the PlantVillage dataset.

| Property | Value |
|---|---|
| Dataset | PlantVillage |
| Unique images | 20,624 |
| Image dimensions | 224 × 224 |
| Number of classes | 15 |
| Training batch size | 32 |
| Training epochs | 10 |

### Model Architecture

The custom CNN consists of four convolutional blocks.

Each block incorporates:

- Convolutional layers
- Batch Normalization
- ReLU activation
- Max Pooling

The feature extraction layers are followed by Adaptive Average Pooling and a fully connected classification head with dropout.

**Model configuration:**

- Input: 224 × 224 RGB images
- Convolutional channels: 32, 64, 128, 256
- Hidden classifier layer: 128 neurons
- Output: 15 disease categories
- Trainable parameters: 424,207

### Training Configuration

| Parameter | Value |
|---|---|
| Optimizer | Adam |
| Learning rate | 0.001 |
| Weight decay | 0.0001 |
| Loss function | Cross Entropy Loss |
| Batch size | 32 |
| Epochs | 10 |
| Image normalization | ImageNet mean and standard deviation |

---

## 📊 Model Evaluation

The trained model was evaluated on a held-out test set.

| Metric | Result |
|---|---:|
| Test Accuracy | **92.70%** |
| Macro Precision | 91.94% |
| Macro Recall | 91.53% |
| Macro F1-Score | 91.47% |
| Test Images | 3,094 |

The model checkpoint is saved at:

`ml_pipeline/checkpoints/best_model.pth`

Evaluation artifacts include:

- Classification report
- Confusion matrix
- Training and validation metrics

**Important:** These results represent performance on the PlantVillage test split. They should not be interpreted as equivalent real-world diagnostic accuracy. Generalization to photographs taken in natural environments requires additional evaluation.

---

## ⚙️ Backend Architecture

The backend is powered by FastAPI and integrates the trained PyTorch model through a dedicated diagnosis service.

The model is initialized during application startup and reused for incoming prediction requests.

### Implemented API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/api/v1/classes` | Returns supported disease categories |
| GET | `/api/v1/model-info` | Returns model metadata |
| POST | `/api/v1/predict` | Predicts plant disease from an uploaded image |

### Prediction Pipeline

1. User uploads an image.
2. Backend validates the uploaded file.
3. Image integrity and dimensions are checked.
4. Image is converted to RGB.
5. Preprocessing transforms the image into model-compatible input.
6. CNN generates classification scores.
7. Top three predictions are returned through the API.

### API Features

- 10 MB upload size restriction
- Image dimension and pixel-count validation
- Corrupted image detection
- Decompression bomb protection
- Structured responses using Pydantic
- HTTP error handling
- Automated API tests

---

## 🛠️ Technology Stack

| Subsystem | Technologies |
|---|---|
| Programming Language | Python |
| Machine Learning | PyTorch, Torchvision |
| Data Processing | Pandas, NumPy |
| Computer Vision | Pillow |
| Backend | FastAPI, Pydantic |
| API Testing | Pytest, HTTPX |
| Frontend (planned) | React, Vite, JavaScript, Tailwind CSS |
| Database (planned) | Supabase, PostgreSQL |
| Deployment (planned) | Vercel and Python-compatible backend hosting |

---

## 🏗️ Project Structure

```text
plant-disease-detector/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── assistant.py
│   │   │   ├── history.py
│   │   │   ├── plants.py
│   │   │   └── predict.py
│   │   │
│   │   ├── core/
│   │   ├── database/
│   │   ├── schemas/
│   │   │   └── responses.py
│   │   │
│   │   ├── services/
│   │   │   └── diagnosis.py
│   │   │
│   │   └── main.py
│   │
│   ├── tests/
│   │   └── test_api.py
│   │
│   └── requirements.txt
│
├── ml_pipeline/
│   ├── datasets/
│   │   ├── raw/
│   │   └── processed/
│   │
│   ├── preprocessing/
│   │   ├── split.py
│   │   ├── transforms.py
│   │   └── validation.py
│   │
│   ├── models/
│   │   └── architecture.py
│   │
│   ├── training/
│   │   ├── config.py
│   │   └── train.py
│   │
│   ├── inference/
│   │   └── predict.py
│   │
│   ├── evaluation/
│   │   ├── evaluate.py
│   │   └── metrics.py
│   │
│   └── checkpoints/
│       └── best_model.pth
│
├── frontend/
│
├── docs/
│
├── .gitignore
└── README.md
```

*The structure above highlights the main project components; individual directories may contain additional files.*

---

## 💻 Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/ZeShaky-l/plant-disease-detector
cd plant-disease-detector
```

### 2. Create a virtual environment

```bash
cd backend
python -m venv .venv
```

### 3. Activate the environment

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Start the FastAPI server

From the project root, with the virtual environment activated:

```powershell
$env:PYTHONPATH = (Get-Location).Path

uvicorn app.main:app --app-dir backend --reload
```

### 6. Access API documentation

Open:

`http://127.0.0.1:8000/docs`

---

## 🧪 Running Tests

From the backend directory, activate the virtual environment and run:

```bash
python -m pytest -v
```

The current automated API test suite contains **11 passing tests** covering health checks, model information, supported classes, image predictions and upload validation.

---

## 🌱 Future Development

The long-term roadmap includes:

- A responsive, mobile-first gardening dashboard.
- Plant identification and personalized plant profiles.
- Disease explanations and treatment recommendations.
- Support for paan, bhindi, baingan, lauki and tulsi.
- Hindi language support.
- Text and voice-based gardening assistance.
- Personal garden management.
- Diagnosis history and tracking.
- Database integration.
- Evaluation using real-world plant photographs.
- Deployment and production hardening.

---

## ⚠️ Limitations

The current classifier is trained on PlantVillage images and supports 15 dataset categories.

It does not yet cover every plant or disease. Predictions should be treated as model-generated suggestions rather than definitive agricultural diagnoses.

The initial dataset and test results do not establish performance under all real-world lighting, background and environmental conditions.

---

## 👨‍💻 Project Philosophy

PlantCare AI combines machine learning engineering with practical problem-solving.

The goal is not simply to classify plant images, but to develop an accessible system that helps everyday gardeners understand plant health and make better-informed plant-care decisions.