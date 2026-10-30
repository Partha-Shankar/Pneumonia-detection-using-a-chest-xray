# Pneumonia Detection Using Chest X-Ray

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)

A full-stack research application, also referred to in its design documents as DeepBreath AI, that analyzes chest X-ray images for signs of pneumonia. It combines Vision Transformer models in an ensemble, produces visual explanations and a 3D lung reconstruction, and keeps a history of past scans.

> **Disclaimer:** This project is for educational and research purposes only. It is not a medical device, has not been clinically validated, and must not be used to diagnose or treat patients.

## Overview

A user uploads a chest X-ray through the React interface. The Flask backend runs the image through several pretrained models, combines their predictions, and returns a diagnostic summary with attention heatmaps. Further endpoints provide natural-language explanations, literature lookups, and a 3D reconstruction, and scans can be saved for later comparison.

## Key Features

- Multi-model ensemble built on Vision Transformer classifiers
- Attention heatmaps generated with Grad-CAM++
- 3D lung reconstruction from a 2D X-ray, using depth estimation and Marching Cubes
- Generated medical explanations covering anatomical regions and imaging patterns
- Literature search through PubMed, with guideline matching
- Patient history with create, read, update, and delete operations, trend charts, and scan comparison
- Recovery hub with educational resources

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS |
| Visualization | Three.js, React Three Fiber, Recharts, Framer Motion |
| Backend | Flask, Flask-CORS |
| Machine learning | PyTorch, Hugging Face Transformers |
| Image processing | OpenCV, Pillow, SciPy |
| Literature search | Biopython (Entrez) |
| Storage | JSON files and images on the local file system |

## Architecture and Workflow

```mermaid
flowchart TD
    A[React frontend] -->|REST API| B[Flask routes]
    B --> C[AdvancedPneumoniaDetector]
    B --> D[Lung3DReconstructor]
    B --> E[MedicalExplanationGenerator]
    B --> F[MedicalGuidelinesMatcher]
    B --> G[HistoryStorage]
    C --> H[Vision Transformer models]
    F --> I[PubMed]
    G --> J[JSON and image files]
```

## Project Structure

```text
Pneumonia-detection-using-a-chest-xray/
├── backend/
│   ├── server.py               Application entry point
│   ├── routes.py               API routes
│   ├── v5.py                   Detection engine and ensemble
│   ├── reconstruction_3d.py    3D lung reconstruction
│   ├── medical_explanation.py  Explanation generation
│   ├── medical_guidelines.py   PubMed and guideline matching
│   ├── history_storage.py      Scan history storage
│   └── requirements.txt
├── pneumonia-app/              React frontend
├── diagrams/                   PlantUML design diagrams
├── DESIGN_SUMMARY.md
├── HIGH_LEVEL_DESIGN.md
├── LOW_LEVEL_DESIGN.md
└── IEEE_Research_Paper_Sections.md
```

## Installation and Setup

### Prerequisites

- Python 3 and Node.js
- An internet connection on first run, to download the pretrained models from Hugging Face

### Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

```bash
source venv/bin/activate      # Linux and macOS
venv\Scripts\activate         # Windows
```

Install the dependencies and start the server:

```bash
pip install -r requirements.txt
python server.py
```

The API runs at `http://localhost:5000`.

### Frontend

```bash
cd pneumonia-app
npm install
npm run dev
```

The application runs at `http://localhost:5173`.

## Configuration

The ensemble also uses a custom-trained classifier, `best_model.pth`, which is not stored in the repository because of its size. The backend looks for it in the `backend` directory and reports an error in the console if it is missing. The frontend expects the API at `http://localhost:5000/api`.

## Usage

1. Start the backend and the frontend.
2. Open the Diagnostic Lab and upload a chest X-ray image.
3. Review the prediction, heatmaps, and explanations.
4. Save the scan to the patient history, or open the 3D viewer.

### API Reference

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/analyze` | Analyze an X-ray image |
| POST | `/api/3d/reconstruct` | Build a 3D lung reconstruction |
| POST | `/api/medical/explanation` | Generate a medical explanation |
| POST | `/api/medical/guidelines` | Find relevant literature and guidelines |
| POST | `/api/visualizations` | Generate additional visualizations |
| GET | `/api/health` | Check service status |
| GET, POST | `/api/history` | List or save scans |
| GET, PUT, DELETE | `/api/history/<scan_id>` | Read, update, or delete a scan |
| GET | `/api/history/<scan_id>/image/<image_type>` | Retrieve a stored scan image |

See [`backend/HISTORY_API.md`](backend/HISTORY_API.md) for details of the history API.

## Technical Implementation

### Ensemble

The detector loads four pretrained Hugging Face models and the optional custom classifier:

| Model | Source |
| --- | --- |
| `nickmuchi/vit-finetuned-chest-xray-pneumonia` | Hugging Face |
| `dima806/chest_xray_pneumonia_detection` | Hugging Face |
| `lxyuan/vit-xray-pneumonia-classification` | Hugging Face |
| `ahyar002/vit-pneumonia-classification` | Hugging Face |
| `best_model.pth` (ViT base) | Custom-trained, not in the repository |

### 3D Reconstruction

The reconstructor estimates depth from X-ray intensity using a Beer-Lambert attenuation model, then generates a mesh with the Marching Cubes algorithm. The result is an approximation from a single 2D view, not a true volumetric scan.

### Design Documentation

| Document | Contents |
| --- | --- |
| [`DESIGN_SUMMARY.md`](DESIGN_SUMMARY.md) | Summary of the system design |
| [`HIGH_LEVEL_DESIGN.md`](HIGH_LEVEL_DESIGN.md) | Architecture and data flow |
| [`LOW_LEVEL_DESIGN.md`](LOW_LEVEL_DESIGN.md) | Detailed component design |
| [`diagrams/`](diagrams) | Class, sequence, ER, and architecture diagrams |
| [`IEEE_Research_Paper_Sections.md`](IEEE_Research_Paper_Sections.md) | Draft research paper sections |

## Future Scope

- Formal evaluation of the ensemble on an independent test dataset
- Support for lateral and oblique X-ray views
- Model optimization to reduce inference time
