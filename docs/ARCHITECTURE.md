# PlantCare AI architecture

The dataset preparation script, its generated label map and manifest, and the training configuration are in place. Training, evaluation, inference, and the application data flows described here are planned.

## ML pipeline

The existing `ml-pipeline/data.py` script locates dataset class folders, verifies images, and generates `outputs/manifest.csv` and `outputs/labels.json`. Its generated manifest records file paths and label IDs. The current Kaggle artifacts describe that dataset. The initial product targets will need their own labeled examples and evaluation.

- `datasets/raw/` is reserved for source images. `datasets/processed/` is reserved for data produced by preprocessing.
- `preprocessing/` will validate inputs, define training, validation, and test splits, and specify image transforms. Training augmentation will apply to the training split.
- `models/architecture.py` will define PyTorch model architectures shared by training, evaluation, and inference. `models/__init__.py` marks the model definitions package.
- `training/train.py` is the placeholder for the training entry point. It will coordinate model construction, data loading, and checkpoint creation using settings from `training/config.py`. `training/__init__.py` marks the training package.
- `training/config.py` defines `TrainingConfig`, which centralizes batch size, learning rate, epoch count, image dimensions in `(height, width)` order, data loader worker count, random seed, and checkpoint directory. Callers can override these starter defaults when constructing a run configuration. The default checkpoint directory resolves to `ml-pipeline/checkpoints/` from the configuration file's location, independent of the working directory.
- `evaluation/` will measure performance on held-out data. `outputs/` holds the existing metadata and is also the planned location for evaluation reports.
- `inference/` will load an evaluated checkpoint with its corresponding label map, apply the expected image preprocessing, and return predictions for plant identity and disease.

## Backend

The FastAPI entry point will live in `backend/app/main.py`. Routes in `api/` will handle image prediction, plant and garden operations, gardening assistant conversations, and diagnosis history. Pydantic models in `schemas/` will describe request and response payloads. Runtime settings will live in `core/`.

The diagnosis service will coordinate inference and pass results to the recommendations service for disease explanations and treatment guidance. The plant service will manage plant information and personal garden operations. The assistant service will coordinate text and voice conversations. `backend/tests/` is reserved for backend test coverage.

## Frontend

The React application will use Vite and Tailwind CSS. `src/pages/` will hold screens, `src/components/` will hold reusable UI elements, and `src/services/` will call the backend. `src/hooks/`, `src/context/`, and `src/utils/` will hold reusable stateful behavior, shared state, and utilities. `src/i18n/` will hold English and Hindi interface strings. `src/assets/` and `public/` will hold bundled and directly served assets, respectively.

The mobile-first interface will support taking or uploading a plant photo, reviewing a diagnosis, managing a personal garden, viewing past diagnoses, and using the assistant by text or voice.

## Database integration

Supabase will provide hosted PostgreSQL for personal garden records and diagnosis history. The backend's `app/database/` package will contain the connection and data access code. Personal records will be associated with the account that owns them, and the backend will scope reads and writes to the authenticated user. Database credentials will be configured on the backend.

## Subsystem communication

1. The React frontend will send photos and other application requests to FastAPI over HTTPS.
2. For a diagnosis, FastAPI will pass the image to the inference module running in the Python environment. The backend will combine the prediction with available explanations and recommendations, then return a structured response.
3. For garden management and diagnosis history, the backend will read or write the user's records in Supabase PostgreSQL and return the relevant records to the frontend.
4. Assistant requests will go through the assistant route and service. The frontend will present the text or voice response for the chosen interaction.
5. The frontend is planned for Vercel. The backend and inference are planned for Python-compatible hosting, where the deployed inference code can load the matching model artifacts.
