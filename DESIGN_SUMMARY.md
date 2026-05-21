# Design Summary - Pneumonia Detection System

## Quick Overview

This document provides a high-level summary of the system design. For detailed diagrams and documentation, see:
- `HIGH_LEVEL_DESIGN.md` - Complete design documentation
- `diagrams/` - PlantUML diagram files

---

## System Architecture

### Three-Tier Architecture

```
┌─────────────────────────────────────┐
│      Frontend Layer (React)         │
│  - DiagnosticLab, PatientHistory   │
│  - Components, UI/UX                 │
└──────────────┬──────────────────────┘
               │ HTTP REST API
┌──────────────▼──────────────────────┐
│      API Layer (Flask)              │
│  - Routes, CORS, Request Handling    │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Business Logic Layer (Python)     │
│  - AdvancedPneumoniaDetector         │
│  - 5-Model Ensemble                  │
│  - 3D Reconstruction                 │
│  - Medical Analysis                  │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Data Layer (File-based)        │
│  - JSON Storage                      │
│  - File System (Images)              │
└─────────────────────────────────────┘
```

---

## Key Components

### Backend Classes

1. **AdvancedPneumoniaDetector** (Main AI Engine)
   - 5-model ensemble for high accuracy
   - Image preprocessing and analysis
   - Attention map generation
   - Complication prediction

2. **Lung3DReconstructor**
   - 3D volume reconstruction from 2D X-rays
   - Depth estimation using Beer-Lambert Law
   - Marching cubes algorithm for mesh generation

3. **MedicalExplanationGenerator**
   - Anatomical lobe mapping
   - Texture pattern analysis
   - Medical feature detection (air bronchograms, pleural effusion)
   - Natural language report generation

4. **MedicalGuidelinesMatcher**
   - PubMed literature search
   - CDC/WHO guideline matching
   - Evidence-based treatment protocol generation

5. **HistoryStorage**
   - Patient scan history management
   - File-based storage (JSON + images)
   - CRUD operations for scans

### Frontend Components

1. **DiagnosticLab** - Main analysis interface
2. **PatientHistory** - Historical scan viewing
3. **HistoryDetail** - Individual scan details
4. **Various UI Components** - Cards, charts, viewers

---

## Data Flow

### X-Ray Analysis Flow

```
User Upload → Frontend (base64) → API → Detector
    ↓
5-Model Ensemble Prediction
    ↓
Attention Map Generation
    ↓
3D Reconstruction
    ↓
Medical Analysis
    ↓
Guidelines Matching
    ↓
Save to History
    ↓
Return Results → Frontend → Display
```

### Patient History Flow

```
User Request → API → HistoryStorage → JSON File
    ↓
Parse & Format
    ↓
Return to Frontend
    ↓
Display in UI
```

---

## Data Model

### Main Entities

1. **SCAN**
   - Primary entity for patient scans
   - Contains metadata (id, timestamp, status, confidence, etc.)

2. **SCAN_IMAGE**
   - Original and heatmap images
   - Stored in `scans/{scan_id}/` folder

3. **SCAN_RESULT**
   - Full analysis result JSON
   - Stored in `scans/{scan_id}/result.json`

4. **ANALYSIS_RESULT**
   - Embedded analysis data
   - Includes diagnosis, confidence, visualizations, etc.

### File Structure

```
data/
├── patient_history.json          # Main index
└── scans/
    └── {scan_id}/
        ├── original.png
        ├── heatmap.png
        ├── metadata.json
        └── result.json
```

---

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/analyze` | Complete X-ray analysis |
| GET | `/api/history` | Get all scans |
| GET | `/api/history/:id` | Get scan by ID |
| POST | `/api/history` | Save new scan |
| PUT | `/api/history/:id` | Update scan |
| DELETE | `/api/history/:id` | Delete scan |
| GET | `/api/health` | Health check |

---

## Technology Stack

### Frontend
- **React 18+** - UI framework
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Vite** - Build tool

### Backend
- **Python 3.8+** - Programming language
- **Flask** - Web framework
- **PyTorch** - Deep learning
- **Transformers** - HuggingFace models
- **OpenCV** - Image processing
- **NumPy/SciPy** - Scientific computing

### ML Models
- **Vision Transformer (ViT)** - 5-model ensemble
- **Custom-trained classifier** - High-accuracy model
- **Pre-trained models** - From HuggingFace

---

## Key Design Patterns

1. **Modular Architecture** - Separation of concerns
2. **Ensemble Learning** - Multiple models for accuracy
3. **RESTful API** - Standard HTTP methods
4. **File-based Storage** - Simple JSON + file system
5. **Component-based UI** - Reusable React components
6. **Lazy Loading** - Performance optimization

---

## Security Features

- Input validation
- File path sanitization
- CORS configuration
- Error handling
- Temporary file cleanup

---

## Performance Optimizations

- Model caching (loaded once at startup)
- Lazy loading of React components
- Image compression
- Batch processing
- File system caching
- LocalStorage fallback

---

## Future Enhancements

1. Database migration (SQL/NoSQL)
2. User authentication
3. Cloud storage integration
4. Real-time updates (WebSocket)
5. Advanced analytics
6. Mobile app (React Native)
7. API rate limiting
8. Redis caching layer

---

## Diagram Files

All diagrams are available in:
- **PlantUML format**: `diagrams/*.puml`
- **Mermaid format**: `HIGH_LEVEL_DESIGN.md`

### Diagram Types

1. **Class Diagram** - Object structure and relationships
2. **Sequence Diagram** - Temporal interaction flow
3. **E-R Diagram** - Data model structure
4. **Architecture Diagram** - System organization

---

## Quick Start for Diagrams

### View PlantUML Diagrams

1. **VS Code**: Install "PlantUML" extension → Open `.puml` file → Press `Alt+D`
2. **Online**: Copy `.puml` content → Paste at http://www.plantuml.com/plantuml/uml/
3. **CLI**: Install PlantUML → Run `plantuml diagram.puml`

### View Mermaid Diagrams

- Open `HIGH_LEVEL_DESIGN.md` in GitHub/GitLab (auto-renders)
- Or use Mermaid Live Editor: https://mermaid.live/

---

## Contact & Documentation

- Main Design Doc: `HIGH_LEVEL_DESIGN.md`
- Diagram Files: `diagrams/`
- API Documentation: `backend/HISTORY_API.md`

---

*Last Updated: 2024*
*System: DeepBreath AI - Pneumonia Detection System*

