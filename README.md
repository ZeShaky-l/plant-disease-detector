# PlantCare AI

PlantCare AI is a planned plant health and gardening assistant designed first for the project author's mother. The mobile-first interface will use a cozy botanical design, with English as the default and a Hindi translation option.

The planned features include plant identification, photo-based disease detection, disease explanations and treatment recommendations, text and voice gardening conversations, personal garden management, and diagnosis history.

The initial target plants are paan (betel leaf), bhindi (okra), baingan (brinjal), lauki (bottle gourd), and tulsi (holy basil). The design allows additional plants to be supported as labeled data becomes available.

## Current status

The existing `ml-pipeline/data.py` script locates class folders in the Kaggle dataset it downloads, checks image files, and writes a label map and image manifest. The existing `labels.json` and `manifest.csv` are dataset artifacts from that workflow. Support for the five target plants is planned.

The application, model training and inference, database integration, and deployment are planned. The new source files are starters for future implementation.

## Planned technology stack

| Subsystem | Technologies |
| --- | --- |
| Machine learning | Python, PyTorch, Torchvision, OpenCV, Scikit-learn, Pandas, NumPy |
| Backend | Python, FastAPI, Pydantic |
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| Database | Supabase and PostgreSQL |
| Deployment | Vercel for the frontend and Python-compatible hosting for the backend and inference |

## Architecture overview

- `ml-pipeline/` holds dataset preparation and the planned training, evaluation, and inference modules.
- `backend/` will expose HTTP endpoints, coordinate application services, and manage database access.
- `frontend/` will provide the mobile interface for photo diagnosis, garden management, diagnosis history, and assistant conversations.
- `docs/` holds design documentation. The subsystem boundaries and planned data flows are described in [ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Directory structure

```text
plant-disease-detector/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── assistant.py
│   │   │   ├── history.py
│   │   │   ├── plants.py
│   │   │   └── predict.py
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py
│   │   ├── database/
│   │   │   └── __init__.py
│   │   ├── schemas/
│   │   │   └── __init__.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── assistant.py
│   │   │   ├── diagnosis.py
│   │   │   ├── plant_service.py
│   │   │   └── recommendations.py
│   │   ├── __init__.py
│   │   └── main.py
│   ├── tests/
│   │   └── __init__.py
│   └── requirements.txt
├── docs/
│   └── ARCHITECTURE.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── i18n/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── ml-pipeline/
│   ├── checkpoints/
│   ├── datasets/
│   │   ├── processed/
│   │   └── raw/
│   ├── evaluation/
│   │   ├── __init__.py
│   │   ├── evaluate.py
│   │   └── metrics.py
│   ├── inference/
│   │   ├── __init__.py
│   │   └── predict.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── architecture.py
│   ├── outputs/
│   │   ├── labels.json
│   │   └── manifest.csv
│   ├── preprocessing/
│   │   ├── __init__.py
│   │   ├── split.py
│   │   ├── transforms.py
│   │   └── validation.py
│   ├── training/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   └── train.py
│   ├── data.py
│   └── requirements.txt
├── .gitignore
└── README.md
```
