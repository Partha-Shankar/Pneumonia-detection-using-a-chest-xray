# High-Level Design Documentation
## Pneumonia Detection System - DeepBreath AI

---

## Table of Contents
1. [Class Diagram](#1-class-diagram)
2. [Sequence Diagrams](#2-sequence-diagrams)
3. [E-R Diagram](#3-e-r-diagram)
4. [System Architecture Overview](#4-system-architecture-overview)

---

## 1. Class Diagram

### 1.1 Backend Classes

```mermaid
classDiagram
    class Flask {
        +Flask app
        +CORS middleware
        +register_routes()
    }
    
    class AdvancedPneumoniaDetector {
        -device: torch.device
        -models: Dict[str, Model]
        -processors: Dict[str, Processor]
        -infection_models: Dict
        -lung_3d: Lung3DReconstructor
        -medical_explainer: MedicalExplanationGenerator
        -guidelines_matcher: MedicalGuidelinesMatcher
        +load_models()
        +analyze_xray(image_path: str) Dict
        +ensemble_prediction(image: Image) Dict
        +preprocess_image(image, target_size) Image
        +get_enhanced_heatmap(model, processor, image) np.ndarray
        +get_attention_map(model, processor, image) np.ndarray
        +create_lung_mask(image) np.ndarray
        +predict_complications(ensemble_conf, regions, pneumonia_type) Dict
        +generate_infection_prediction(total_affected) Dict
        +generate_what_if_scenarios(attention, total_affected, image) List
        +generate_all_visualizations(image, attention, regions, results) Dict
        +generate_recommendations(ensemble_conf, total_affected) List
    }
    
    class Lung3DReconstructor {
        +estimate_depth_from_intensity(image, attention_map) Tuple
        +create_3d_point_cloud(image, attention_map, depth_map, mask) np.ndarray
        +calculate_volume_marching_cubes(depth_map, consolidation_mask) Dict
        +visualize_3d_lung(points, colors, mesh_data) str
        +reconstruct_3d_lung_volume(image, attention_map) Dict
        +create_parametric_lung_model() Dict
    }
    
    class MedicalExplanationGenerator {
        +map_anatomical_lobes(attention_map, target_size) Dict
        +analyze_texture_pattern(attention_map, image) str
        +detect_air_bronchogram(attention_map, image) bool
        +detect_pleural_effusion(image) bool
        +generate_medical_explanation(attention_map, image, lobe_results, ...) Tuple
    }
    
    class MedicalGuidelinesMatcher {
        +search_pubmed(query, max_results) List
        +get_cdc_guidelines() List
        +get_who_guidelines() List
        +extract_treatment_recommendations(text) List
        +match_findings_to_guidelines(diagnosis, severity, type, ...) List
        +generate_evidence_based_treatment(ai_results, guidelines) Dict
    }
    
    class HistoryStorage {
        -storage_dir: str
        -history_file: str
        -images_dir: str
        -scans_dir: str
        +save_scan(scan_data: Dict) Dict
        +get_all_scans() List[Dict]
        +get_scan_by_id(scan_id: str) Optional[Dict]
        +update_scan(scan_id: str, updates: Dict) Optional[Dict]
        +delete_scan(scan_id: str) bool
        +get_image_path(scan_id: str, image_type: str) Optional[str]
        -_load_history() List[Dict]
        -_save_history(history: List[Dict])
        -_save_image(image_base64: str, scan_id: str, image_type: str) str
        -_make_json_serializable(obj: Any) Any
    }
    
    class Routes {
        +register_routes(app: Flask, detector: AdvancedPneumoniaDetector)
        +analyze_image() Response
        +reconstruct_3d() Response
        +get_medical_explanation() Response
        +get_medical_guidelines() Response
        +get_visualizations() Response
        +health_check() Response
        +get_history() Response
        +save_history() Response
        +get_scan_detail(scan_id: str) Response
        +update_scan(scan_id: str) Response
        +delete_scan(scan_id: str) Response
        +get_scan_image(scan_id: str, image_type: str) Response
    }
    
    Flask --> Routes : uses
    Routes --> AdvancedPneumoniaDetector : uses
    Routes --> HistoryStorage : uses
    AdvancedPneumoniaDetector --> Lung3DReconstructor : contains
    AdvancedPneumoniaDetector --> MedicalExplanationGenerator : contains
    AdvancedPneumoniaDetector --> MedicalGuidelinesMatcher : contains
```

### 1.2 Frontend Components

```mermaid
classDiagram
    class App {
        +Router
        +Routes
        +Navbar
    }
    
    class DiagnosticLab {
        -fileObject: File
        -fileURL: string
        -isLoading: boolean
        -result: Dict
        +handleFileUpload(file: File)
        +handleAnalyze()
        +saveToLocalStorage(result, fileURL)
    }
    
    class PatientHistory {
        -patientHistoryData: Array
        -selectedScans: Array
        -showCompareModal: boolean
        +loadHistory()
        +handleSelectScan(scanId: string)
        +handleCompare()
    }
    
    class HistoryDetail {
        -scan: Dict
        -isLoading: boolean
        +loadScanDetail(scanId: string)
    }
    
    class UploadCard {
        -onFileSelect: Function
        -fileURL: string
        +handleFileChange(event)
        +handleDrop(event)
    }
    
    class DiagnosisCard {
        -diagnosis: string
        -confidence: number
        -severity: string
        -pneumoniaType: string
    }
    
    class HeatmapViewer {
        -heatmapImage: string
        -originalImage: string
        -onEnlarge: Function
    }
    
    class MedicalExplanation {
        -medicalExplanation: Dict
        -lobeAnalysis: Dict
    }
    
    class MedicalGuidelines {
        -guidelines: Array
        -treatmentProtocol: Dict
    }
    
    class Lung3DViewer {
        -lung3DData: Dict
        -onView3D: Function
    }
    
    class TrendChart {
        -data: Array
        -hoveredIndex: number
        +renderChart()
    }
    
    class HistoryRow {
        -scan: Dict
        -isSelected: boolean
        -onSelect: Function
        -onViewDetail: Function
    }
    
    class CompareModal {
        -scans: Array
        -onClose: Function
        +renderComparison()
    }
    
    App --> DiagnosticLab
    App --> PatientHistory
    App --> HistoryDetail
    DiagnosticLab --> UploadCard
    DiagnosticLab --> DiagnosisCard
    DiagnosticLab --> HeatmapViewer
    DiagnosticLab --> MedicalExplanation
    DiagnosticLab --> MedicalGuidelines
    DiagnosticLab --> Lung3DViewer
    PatientHistory --> TrendChart
    PatientHistory --> HistoryRow
    PatientHistory --> CompareModal
```

---

## 2. Sequence Diagrams

### 2.1 X-Ray Analysis Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as React Frontend
    participant API as Flask API
    participant Detector as AdvancedPneumoniaDetector
    participant Models as ML Models (5-model ensemble)
    participant 3DReconstructor as Lung3DReconstructor
    participant MedicalExplainer as MedicalExplanationGenerator
    participant GuidelinesMatcher as MedicalGuidelinesMatcher
    participant HistoryStorage as HistoryStorage
    
    User->>Frontend: Upload X-ray image
    Frontend->>Frontend: Convert to base64
    Frontend->>API: POST /api/analyze {image: base64}
    
    API->>API: Decode base64 image
    API->>API: Save to temp file
    API->>Detector: analyze_xray(temp_path)
    
    Detector->>Detector: Preprocess image
    Detector->>Models: ensemble_prediction(image)
    
    loop For each model (5 models)
        Models->>Models: Process image
        Models->>Models: Get prediction probabilities
    end
    
    Models->>Detector: Return ensemble predictions
    Detector->>Detector: Calculate weighted ensemble confidence
    Detector->>Detector: Determine pneumonia type (Bacterial/Viral)
    Detector->>Detector: Generate attention maps
    Detector->>Detector: Identify affected regions
    Detector->>Detector: Predict complications
    Detector->>Detector: Generate infection prediction
    
    Detector->>3DReconstructor: reconstruct_3d_lung_volume(image, attention_map)
    3DReconstructor->>3DReconstructor: Estimate depth from intensity
    3DReconstructor->>3DReconstructor: Create 3D point cloud
    3DReconstructor->>3DReconstructor: Calculate volume (marching cubes)
    3DReconstructor->>3DReconstructor: Generate 3D visualization
    3DReconstructor->>Detector: Return 3D reconstruction data
    
    Detector->>MedicalExplainer: Generate medical explanation
    MedicalExplainer->>MedicalExplainer: Map anatomical lobes
    MedicalExplainer->>MedicalExplainer: Analyze texture patterns
    MedicalExplainer->>MedicalExplainer: Detect air bronchograms
    MedicalExplainer->>MedicalExplainer: Detect pleural effusion
    MedicalExplainer->>Detector: Return medical explanation
    
    Detector->>GuidelinesMatcher: Match findings to guidelines
    GuidelinesMatcher->>GuidelinesMatcher: Search PubMed
    GuidelinesMatcher->>GuidelinesMatcher: Get CDC/WHO guidelines
    GuidelinesMatcher->>GuidelinesMatcher: Generate treatment protocol
    GuidelinesMatcher->>Detector: Return guidelines & treatment
    
    Detector->>Detector: Generate visualizations (heatmaps, overlays)
    Detector->>Detector: Generate what-if scenarios
    Detector->>Detector: Generate recommendations
    Detector->>API: Return complete analysis result
    
    API->>HistoryStorage: save_scan(scan_data)
    HistoryStorage->>HistoryStorage: Save images to disk
    HistoryStorage->>HistoryStorage: Save metadata to JSON
    HistoryStorage->>HistoryStorage: Update patient_history.json
    HistoryStorage->>API: Return saved scan with ID
    
    API->>API: Clean up temp file
    API->>Frontend: Return JSON response {success, diagnosis, confidence, ...}
    
    Frontend->>Frontend: Update UI with results
    Frontend->>Frontend: Save to localStorage
    Frontend->>User: Display analysis results
```

### 2.2 Patient History Retrieval Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as PatientHistory Page
    participant API as Flask API
    participant HistoryStorage as HistoryStorage
    participant FileSystem as File System
    
    User->>Frontend: Navigate to /history
    Frontend->>Frontend: Component mounts
    Frontend->>API: GET /api/history
    
    API->>HistoryStorage: get_all_scans()
    HistoryStorage->>FileSystem: Read patient_history.json
    FileSystem->>HistoryStorage: Return JSON data
    HistoryStorage->>HistoryStorage: Parse and format scans
    HistoryStorage->>API: Return List[Dict]
    
    API->>Frontend: Return {success: true, scans: [...], count: N}
    Frontend->>Frontend: Update state with scans
    Frontend->>Frontend: Render TrendChart
    Frontend->>Frontend: Render HistoryRow components
    Frontend->>User: Display patient history
    
    User->>Frontend: Click on scan row
    Frontend->>Frontend: Navigate to /history/:id
    Frontend->>API: GET /api/history/:id
    
    API->>HistoryStorage: get_scan_by_id(scan_id)
    HistoryStorage->>FileSystem: Read patient_history.json
    HistoryStorage->>HistoryStorage: Find scan by ID
    HistoryStorage->>API: Return scan Dict
    
    API->>Frontend: Return {success: true, scan: {...}}
    Frontend->>Frontend: Display scan details
    Frontend->>User: Show detailed scan information
```

### 2.3 3D Reconstruction Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as DiagnosticLab
    participant API as Flask API
    participant Detector as AdvancedPneumoniaDetector
    participant 3DReconstructor as Lung3DReconstructor
    
    User->>Frontend: Click "View 3D Reconstruction"
    Frontend->>Frontend: Extract attention map from result
    Frontend->>API: POST /api/analyze (if not already done)
    
    Note over API,Detector: Analysis already performed,<br/>3D data included in response
    
    API->>Detector: analyze_xray(image_path)
    Detector->>3DReconstructor: reconstruct_3d_lung_volume(image, attention_map)
    
    3DReconstructor->>3DReconstructor: estimate_depth_from_intensity(image, attention_map)
    Note over 3DReconstructor: Apply Beer-Lambert Law:<br/>d = -ln(I/I₀) / μ
    
    3DReconstructor->>3DReconstructor: create_3d_point_cloud(image, attention_map, depth_map, mask)
    Note over 3DReconstructor: Convert 2D pixels to 3D points<br/>(x, y) → (x, y, z)
    
    3DReconstructor->>3DReconstructor: calculate_volume_marching_cubes(depth_map, consolidation_mask)
    Note over 3DReconstructor: Use marching cubes algorithm<br/>to create 3D mesh
    
    3DReconstructor->>3DReconstructor: visualize_3d_lung(points, colors, mesh_data)
    Note over 3DReconstructor: Generate 3D visualization<br/>as base64 image
    
    3DReconstructor->>Detector: Return {volume, mesh, visualization}
    Detector->>API: Return analysis with 3D data
    API->>Frontend: Return JSON with lung3D field
    
    Frontend->>Frontend: Navigate to /3d-viewer
    Frontend->>Frontend: Render Lung3DViewerPage
    Frontend->>User: Display interactive 3D visualization
```

---

## 3. E-R Diagram

### 3.1 Patient History Data Model

```mermaid
erDiagram
    SCAN ||--o{ SCAN_IMAGE : has
    SCAN ||--|| SCAN_RESULT : contains
    SCAN ||--|| SCAN_METADATA : has
    
    SCAN {
        string id PK "SCN-{timestamp}-{random}"
        datetime timestamp
        datetime date
        string status "PNEUMONIA, NORMAL, IMPROVING"
        float confidence "0-100"
        string severity "MILD, MODERATE, SEVERE, CRITICAL"
        string type "BACTERIAL, VIRAL, UNKNOWN"
        string aiNotes
        string doctorNotes
        datetime updatedAt
    }
    
    SCAN_IMAGE {
        string scan_id FK
        string image_type "original, heatmap"
        string file_path "scans/{scan_id}/{type}.png"
        string base64_data "Fallback if file missing"
    }
    
    SCAN_RESULT {
        string scan_id FK
        json fullResult "Complete analysis JSON"
        string result_file_path "scans/{scan_id}/result.json"
    }
    
    SCAN_METADATA {
        string scan_id FK
        json metadata "Lightweight metadata JSON"
        string metadata_file_path "scans/{scan_id}/metadata.json"
    }
    
    ANALYSIS_RESULT {
        string scan_id FK
        string diagnosis "PNEUMONIA DETECTED, NORMAL"
        float ensembleConfidence
        string pneumoniaType
        string severity
        json affectedAreas
        json complications
        json infectionPrediction
        json visualizations
        json lung3D
        json medicalExplanation
        json lobeAnalysis
        json medicalGuidelines
        json recommendations
        json whatIfScenarios
    }
    
    SCAN ||--|| ANALYSIS_RESULT : generates
```

### 3.2 File System Structure

```
data/
├── patient_history.json          # Main history index
├── images/                       # Legacy image storage
│   ├── {scan_id}_original.png
│   └── {scan_id}_heatmap.png
└── scans/                        # Scan-specific folders
    ├── {scan_id}/
    │   ├── original.png          # Original X-ray image
    │   ├── heatmap.png           # AI-generated heatmap
    │   ├── metadata.json         # Scan metadata
    │   └── result.json           # Full analysis result
    └── {scan_id}/
        └── ...
```

### 3.3 Data Flow

```mermaid
flowchart TD
    A[User Uploads X-ray] --> B[Frontend: Convert to base64]
    B --> C[API: Decode & Save Temp]
    C --> D[Detector: Analyze]
    D --> E[Generate Analysis Result]
    E --> F[HistoryStorage: Save Scan]
    
    F --> G[Create Scan Folder]
    G --> H[Save Images to scans/{id}/]
    G --> I[Save result.json]
    G --> J[Save metadata.json]
    G --> K[Update patient_history.json]
    
    K --> L[Return Scan ID to Frontend]
    L --> M[Frontend: Save to localStorage]
    M --> N[Display Results to User]
    
    O[User Views History] --> P[API: GET /api/history]
    P --> Q[HistoryStorage: Load patient_history.json]
    Q --> R[Return Scans List]
    R --> S[Frontend: Display History]
    
    T[User Views Scan Detail] --> U[API: GET /api/history/:id]
    U --> V[HistoryStorage: Find Scan by ID]
    V --> W[Load result.json if needed]
    W --> X[Return Full Scan Data]
    X --> Y[Frontend: Display Details]
```

---

## 4. System Architecture Overview

### 4.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer (React)"
        A[React App]
        B[DiagnosticLab]
        C[PatientHistory]
        D[HistoryDetail]
        E[Components]
    end
    
    subgraph "API Layer (Flask)"
        F[Flask Server]
        G[Routes Module]
        H[CORS Middleware]
    end
    
    subgraph "Business Logic Layer"
        I[AdvancedPneumoniaDetector]
        J[5-Model Ensemble]
        K[Lung3DReconstructor]
        L[MedicalExplanationGenerator]
        M[MedicalGuidelinesMatcher]
    end
    
    subgraph "Data Layer"
        N[HistoryStorage]
        O[JSON File Storage]
        P[File System]
    end
    
    subgraph "External Services"
        Q[HuggingFace Models]
        R[PubMed API]
        S[CDC/WHO Guidelines]
    end
    
    A --> B
    A --> C
    A --> D
    B --> E
    C --> E
    D --> E
    
    E -->|HTTP REST| F
    F --> G
    F --> H
    
    G --> I
    I --> J
    I --> K
    I --> L
    I --> M
    
    G --> N
    N --> O
    N --> P
    
    J --> Q
    M --> R
    M --> S
```

### 4.2 Technology Stack

**Frontend:**
- React 18+ (with Hooks)
- React Router (routing)
- Tailwind CSS (styling)
- Framer Motion (animations)
- Vite (build tool)

**Backend:**
- Python 3.8+
- Flask (web framework)
- Flask-CORS (CORS handling)
- PyTorch (deep learning)
- Transformers (HuggingFace models)
- OpenCV (image processing)
- NumPy, SciPy (scientific computing)
- PIL/Pillow (image handling)

**Storage:**
- JSON file-based storage
- File system for images
- LocalStorage (frontend cache)

**ML Models:**
- Vision Transformer (ViT) models
- 5-model ensemble approach
- Custom-trained classifier

### 4.3 Key Design Patterns

1. **Modular Architecture**: Separation of concerns with dedicated modules
2. **Ensemble Learning**: Multiple models for improved accuracy
3. **RESTful API**: Standard HTTP methods for data operations
4. **File-based Storage**: JSON + file system for simplicity
5. **Component-based UI**: Reusable React components
6. **Lazy Loading**: Code splitting for performance

---

## 5. API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Complete X-ray analysis |
| POST | `/api/3d/reconstruct` | 3D lung reconstruction |
| POST | `/api/medical/explanation` | Get medical explanation |
| POST | `/api/medical/guidelines` | Get treatment guidelines |
| POST | `/api/visualizations` | Get visualizations |
| GET | `/api/health` | Health check |
| GET | `/api/history` | Get all scans |
| POST | `/api/history` | Save new scan |
| GET | `/api/history/:id` | Get scan by ID |
| PUT | `/api/history/:id` | Update scan |
| DELETE | `/api/history/:id` | Delete scan |
| GET | `/api/history/:id/image/:type` | Get scan image |

---

## 6. Data Structures

### 6.1 Analysis Result Structure

```json
{
  "success": true,
  "ensembleConfidence": 87.5,
  "diagnosis": "PNEUMONIA DETECTED",
  "pneumoniaType": "BACTERIAL",
  "severity": "MODERATE",
  "affectedPercentage": 23.4,
  "models": {
    "primary": {"confidence": 85.2, "label": "PNEUMONIA"},
    "secondary": {"confidence": 89.1, "label": "PNEUMONIA"},
    "classifier": {"confidence": 88.7, "label": "BACTERIAL"}
  },
  "affectedAreas": {
    "total": 23.4,
    "leftLung": 12.1,
    "rightLung": 11.3,
    "upperLobes": 8.2,
    "lowerLobes": 15.2
  },
  "complications": {
    "ardsRisk": 15.3,
    "sepsisRisk": 8.7
  },
  "infectionPrediction": {
    "current": 23.4,
    "projected": [25.1, 27.3, 29.8, 32.1, 34.5]
  },
  "visualizations": {
    "heatmap": "base64...",
    "overlay": "base64...",
    "gradcam": "base64..."
  },
  "lung3D": {
    "volume": 1250.5,
    "visualization": "base64...",
    "mesh": {...}
  },
  "medicalExplanation": {
    "summary": "Moderate pneumonia identified...",
    "detailed": "..."
  },
  "lobeAnalysis": {
    "RUL": {"affected_percentage": 5.2, "severity": "moderate"},
    "RML": {"affected_percentage": 8.1, "severity": "high"},
    ...
  },
  "medicalGuidelines": [...],
  "recommendations": [...],
  "whatIfScenarios": [...],
  "scanId": "SCN-1234567890-1234"
}
```

### 6.2 Scan Storage Structure

```json
{
  "id": "SCN-1764503885463-3183",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "date": "2024-01-15T10:30:45.123Z",
  "status": "PNEUMONIA",
  "confidence": 87.5,
  "severity": "MODERATE",
  "type": "BACTERIAL",
  "aiNotes": "Moderate pneumonia identified...",
  "doctorNotes": "No doctor notes yet.",
  "originalImage": "data:image/png;base64,...",
  "heatmapImage": "data:image/png;base64,...",
  "originalImagePath": "scans/SCN-1764503885463-3183/original.png",
  "heatmapImagePath": "scans/SCN-1764503885463-3183/heatmap.png",
  "resultFilePath": "scans/SCN-1764503885463-3183/result.json",
  "fullResult": {...}
}
```

---

## 7. Component Interaction Flow

```mermaid
graph LR
    A[User] -->|1. Upload| B[UploadCard]
    B -->|2. File Selected| C[DiagnosticLab]
    C -->|3. POST /api/analyze| D[Flask API]
    D -->|4. Process| E[AdvancedPneumoniaDetector]
    E -->|5. Return Result| D
    D -->|6. Save| F[HistoryStorage]
    D -->|7. Response| C
    C -->|8. Display| G[DiagnosisCard]
    C -->|9. Display| H[HeatmapViewer]
    C -->|10. Display| I[MedicalExplanation]
    C -->|11. Display| J[Lung3DViewer]
    
    K[User] -->|12. View History| L[PatientHistory]
    L -->|13. GET /api/history| D
    D -->|14. Query| F
    F -->|15. Return Scans| D
    D -->|16. Response| L
    L -->|17. Display| M[TrendChart]
    L -->|18. Display| N[HistoryRow]
    
    O[User] -->|19. Click Scan| P[HistoryDetail]
    P -->|20. GET /api/history/:id| D
    D -->|21. Query| F
    F -->|22. Return Scan| D
    D -->|23. Response| P
    P -->|24. Display| Q[Full Details]
```

---

## 8. Security Considerations

1. **Input Validation**: All image inputs validated before processing
2. **File Path Sanitization**: Prevents directory traversal attacks
3. **CORS Configuration**: Restricted to frontend origin
4. **Error Handling**: Comprehensive try-catch blocks
5. **Data Sanitization**: JSON serialization with type conversion
6. **Temporary File Cleanup**: Automatic cleanup of temp files

---

## 9. Performance Optimizations

1. **Model Caching**: Models loaded once at startup
2. **Lazy Loading**: React components loaded on demand
3. **Image Compression**: Base64 encoding with compression
4. **Batch Processing**: Multiple models processed in parallel
5. **File System Caching**: Images cached on disk
6. **LocalStorage Fallback**: Frontend caching for offline access

---

## 10. Future Enhancements

1. **Database Migration**: Move from JSON to SQL/NoSQL database
2. **User Authentication**: Multi-user support with roles
3. **Cloud Storage**: Integration with cloud storage services
4. **Real-time Updates**: WebSocket support for live updates
5. **Advanced Analytics**: Machine learning on historical data
6. **Mobile App**: React Native mobile application
7. **API Rate Limiting**: Prevent abuse
8. **Caching Layer**: Redis for improved performance

---

*Document Generated: 2024*
*System: DeepBreath AI - Pneumonia Detection System*

