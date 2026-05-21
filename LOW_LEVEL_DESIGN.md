# Low-Level Design Document
## Pneumonia Detection System - DeepBreath AI

**Version:** 1.0  
**Date:** 2024  
**System:** DeepBreath AI - Advanced Pneumonia Detection System

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Core Algorithms](#core-algorithms)
3. [Flow Charts](#flow-charts)
4. [Pseudo Code](#pseudo-code)
5. [Data Structures](#data-structures)
6. [Algorithm Complexity Analysis](#algorithm-complexity-analysis)
7. [Review and Recommendations](#review-and-recommendations)

---

## System Overview

The system implements a multi-stage pipeline for pneumonia detection from chest X-ray images:

1. **Image Preprocessing** → 2. **Ensemble Prediction** → 3. **Attention Map Generation** → 4. **3D Reconstruction** → 5. **Medical Analysis** → 6. **Guidelines Matching** → 7. **Response Generation**

---

## Core Algorithms

### 1. Ensemble Prediction Algorithm

**Purpose:** Combine predictions from 5 Vision Transformer models for high accuracy

**Algorithm:** Weighted Ensemble Voting

```mermaid
graph TD
    A[Input: X-ray Image] --> B[Preprocess Image]
    B --> C[Model 1: Primary ViT]
    B --> D[Model 2: Secondary ViT]
    B --> E[Model 3: Custom Classifier]
    B --> F[Model 4: Tertiary ViT]
    B --> G[Model 5: Quaternary ViT]
    
    C --> H[Get Prediction 1]
    D --> I[Get Prediction 2]
    E --> J[Get Prediction 3]
    F --> K[Get Prediction 4]
    G --> L[Get Prediction 5]
    
    H --> M[Calculate Weights]
    I --> M
    J --> M
    K --> M
    L --> M
    
    M --> N[Weighted Average]
    N --> O[Ensemble Confidence]
    O --> P[Pneumonia Type Classification]
    P --> Q[Return Results]
```

**Pseudo Code:**

```
ALGORITHM: Ensemble_Prediction(image)
INPUT: image (PIL Image)
OUTPUT: results (dict), ensemble_confidence (float), pneumonia_type (string)

BEGIN
    results = {}
    predictions = []
    confidences = []
    
    FOR EACH model IN [primary, secondary, classifier, tertiary, quaternary]:
        IF model IS LOADED THEN
            // Preprocess image for model
            processed = processor(image)
            tensor = processed.to(device)
            
            // Get prediction
            WITH torch.no_grad():
                outputs = model(tensor)
                probs = softmax(outputs.logits)
                pneumonia_prob = probs[PNEUMONIA_CLASS]
                normal_prob = probs[NORMAL_CLASS]
            
            // Store results
            results[model_name] = {
                'pneumonia_conf': pneumonia_prob * 100,
                'normal_conf': normal_prob * 100,
                'label': 'PNEUMONIA' IF pneumonia_prob > 0.5 ELSE 'NORMAL'
            }
            
            predictions.append(pneumonia_prob)
            confidences.append(pneumonia_prob)
        END IF
    END FOR
    
    // Calculate ensemble confidence (weighted average)
    IF predictions IS NOT EMPTY THEN
        // Weight by model confidence
        weights = normalize(confidences)
        ensemble_confidence = sum(predictions[i] * weights[i] for i in range(len(predictions)))
        ensemble_confidence = ensemble_confidence * 100
        
        // Determine pneumonia type
        IF ensemble_confidence > 70 THEN
            pneumonia_type = "BACTERIAL"
        ELSE IF ensemble_confidence > 50 THEN
            pneumonia_type = "VIRAL"
        ELSE
            pneumonia_type = "NORMAL"
        END IF
    ELSE
        ensemble_confidence = 0
        pneumonia_type = "UNKNOWN"
    END IF
    
    RETURN results, ensemble_confidence, pneumonia_type
END
```

**Time Complexity:** O(n × m) where n = number of models (5), m = image processing time  
**Space Complexity:** O(n + k) where k = model memory footprint

---

### 2. Attention Map Generation Algorithm

**Purpose:** Generate heatmaps showing where the model focuses (pneumonia regions)

**Algorithm:** Vision Transformer Attention Extraction

```mermaid
graph TD
    A[Input: Image + Model] --> B[Extract Patches]
    B --> C[Generate Patch Embeddings]
    C --> D[Pass Through Transformer Layers]
    D --> E[Extract Attention Weights]
    E --> F[Reshape to Image Dimensions]
    F --> G[Apply Gaussian Smoothing]
    G --> H[Normalize to 0-1 Range]
    H --> I[Return Attention Map]
```

**Pseudo Code:**

```
ALGORITHM: Generate_Attention_Map(model, processor, image, target_size)
INPUT: model (ViT model), processor (image processor), image (PIL Image), target_size (tuple)
OUTPUT: attention_map (numpy array)

BEGIN
    // Resize image to target size
    image_resized = image.resize(target_size)
    
    // Preprocess for model
    inputs = processor(image_resized, return_tensors="pt")
    inputs = inputs.to(device)
    
    // Forward pass with attention output
    WITH torch.no_grad():
        outputs = model(**inputs, output_attentions=True)
        attentions = outputs.attentions  // List of attention tensors
    
    // Extract attention from last layer
    last_attention = attentions[-1]  // Shape: [batch, heads, patches, patches]
    
    // Average across attention heads
    attention_avg = mean(last_attention, axis=1)  // [batch, patches, patches]
    
    // Extract CLS token attention (how much each patch attends to CLS)
    cls_attention = attention_avg[0, 0, 1:]  // Skip CLS token itself
    
    // Reshape to spatial dimensions
    num_patches = sqrt(cls_attention.length)
    attention_2d = reshape(cls_attention, (num_patches, num_patches))
    
    // Upsample to target_size
    attention_map = resize(attention_2d, target_size, interpolation='bilinear')
    
    // Apply Gaussian smoothing for visualization
    attention_map = gaussian_filter(attention_map, sigma=2.0)
    
    // Normalize to [0, 1]
    attention_map = (attention_map - min(attention_map)) / (max(attention_map) - min(attention_map) + epsilon)
    
    RETURN attention_map
END
```

**Time Complexity:** O(p² × h × l) where p = patches, h = heads, l = layers  
**Space Complexity:** O(p² × h × l)

---

### 3. 3D Lung Volume Reconstruction Algorithm

**Purpose:** Reconstruct 3D lung volume from 2D X-ray using depth estimation

**Algorithm:** Beer-Lambert Law Depth Estimation + Marching Cubes

```mermaid
graph TD
    A[Input: X-ray + Attention Map] --> B[Estimate Depth from Intensity]
    B --> C[Apply Beer-Lambert Law]
    C --> D[Classify Tissue Types]
    D --> E[Create 3D Point Cloud]
    E --> F[Build Volume Grid]
    F --> G[Apply Marching Cubes]
    G --> H[Calculate Volume]
    H --> I[Generate Visualization]
    I --> J[Return 3D Data]
```

**Pseudo Code:**

```
ALGORITHM: Reconstruct_3D_Lung_Volume(image, attention_map)
INPUT: image (PIL Image), attention_map (numpy array)
OUTPUT: 3d_data (dict with volume, visualization, point cloud)

BEGIN
    target_size = (256, 256)
    
    // Step 1: Estimate depth from X-ray intensity using Beer-Lambert Law
    img_array = array(image.resize(target_size))
    img_gray = convert_to_grayscale(img_array)
    img_normalized = img_gray / 255.0
    img_normalized = clip(img_normalized, 0.01, 1.0)  // Avoid log(0)
    
    attention_resized = resize(attention_map, target_size)
    attention_normalized = normalize(attention_resized)
    
    // Define attenuation coefficients (cm⁻¹)
    MU_AIR = 0.001
    MU_LUNG = 0.02
    MU_CONSOLIDATION = 0.05
    MU_BONE = 0.15
    
    // Classify pixels and estimate depth
    depth_map = zeros_like(img_normalized)
    consolidation_mask = zeros_like(img_normalized, dtype=bool)
    
    FOR EACH pixel (i, j) IN image:
        intensity = img_normalized[i, j]
        attention = attention_normalized[i, j]
        
        IF (attention > 0.3) AND (intensity > 0.4) THEN
            // Pneumonia consolidation
            depth_map[i, j] = -ln(intensity + 0.01) / MU_CONSOLIDATION
            consolidation_mask[i, j] = TRUE
        ELSE IF (attention < 0.2) AND (intensity > 0.3) THEN
            // Normal lung
            depth_map[i, j] = -ln(intensity + 0.01) / MU_LUNG
        ELSE IF intensity > 0.85 THEN
            // Bone/chest wall
            depth_map[i, j] = -ln(intensity + 0.01) / MU_BONE
        ELSE
            // Air
            depth_map[i, j] = -ln(intensity + 0.01) / MU_AIR
        END IF
    END FOR
    
    // Clamp depth to reasonable range (0.5cm to 30cm)
    depth_map = clip(depth_map, 0.5, 30.0)
    
    // Apply Gaussian smoothing
    depth_map = gaussian_filter(depth_map, sigma=1.5)
    
    // Step 2: Create 3D point cloud
    h, w = depth_map.shape
    pixel_to_cm = 40.0 / w  // Assume X-ray width is 40cm
    
    points = []
    colors = []
    
    FOR i IN range(h):
        FOR j IN range(w):
            IF consolidation_mask[i, j] OR (depth_map[i, j] > 1.0 AND depth_map[i, j] < 25.0) THEN
                x_cm = j * pixel_to_cm
                y_cm = i * pixel_to_cm
                z_cm = depth_map[i, j]
                
                points.append([x_cm, y_cm, z_cm])
                
                // Color: red for consolidation, gray for normal
                IF consolidation_mask[i, j] THEN
                    colors.append([1.0, 0.3, 0.3])  // Red
                ELSE
                    colors.append([0.5, 0.5, 0.5])  // Gray
                END IF
            END IF
        END FOR
    END FOR
    
    // Step 3: Calculate volume using Marching Cubes
    max_depth = ceil(max(depth_map))
    depth_resolution = max(1, max_depth // 20)
    
    // Create 3D volume grid
    volume = zeros((h, w, max_depth // depth_resolution + 1))
    
    FOR i IN range(h):
        FOR j IN range(w):
            depth_val = int(depth_map[i, j] / depth_resolution)
            depth_val = min(depth_val, volume.shape[2] - 1)
            
            IF consolidation_mask[i, j] THEN
                volume[i, j, :depth_val+1] = 1.0
            ELSE IF depth_map[i, j] > 1.0 THEN
                volume[i, j, :depth_val+1] = 0.5
            END IF
        END FOR
    END FOR
    
    // Apply Marching Cubes algorithm
    consolidation_volume = (volume > 0.8).astype(uint8)
    
    IF sum(consolidation_volume) > 0 THEN
        verts, faces, normals, values = marching_cubes(
            consolidation_volume,
            level=0.5,
            spacing=(pixel_to_cm, pixel_to_cm, depth_resolution)
        )
        
        // Calculate volume from mesh
        volume_ml = 0.0
        FOR EACH face IN faces:
            v0, v1, v2 = verts[face]
            vol = abs(dot(v0, cross(v1, v2))) / 6.0
            volume_ml += vol
        END FOR
    ELSE
        volume_ml = 0.0
        verts, faces = None, None
    END IF
    
    // Step 4: Generate visualization
    visualization = visualize_3d_lung(points, colors, (verts, faces))
    
    // Calculate statistics
    total_lung_volume_ml = sum(depth_map[lung_mask]) * (pixel_to_cm ** 2)
    infection_percentage = (volume_ml / total_lung_volume_ml * 100) IF total_lung_volume_ml > 0 ELSE 0
    
    RETURN {
        'infected_volume_ml': volume_ml,
        'total_lung_volume_ml': total_lung_volume_ml,
        'infection_percentage_volume': infection_percentage,
        'visualization': visualization,
        'point_cloud': {'points': points, 'colors': colors},
        'mesh': {'vertices': verts, 'faces': faces} IF verts IS NOT None ELSE None
    }
END
```

**Time Complexity:** O(h × w × d) where h, w = image dimensions, d = depth resolution  
**Space Complexity:** O(h × w × d + p) where p = number of points in point cloud

---

### 4. Medical Explanation Generation Algorithm

**Purpose:** Generate natural language medical explanations from AI findings

**Algorithm:** Rule-based Medical Report Generation

```mermaid
graph TD
    A[Input: Attention Map + Image + Results] --> B[Map Anatomical Lobes]
    B --> C[Analyze Texture Pattern]
    C --> D[Detect Air Bronchograms]
    D --> E[Detect Pleural Effusion]
    E --> F[Calculate Severity]
    F --> G[Generate Findings]
    G --> H[Generate Recommendations]
    H --> I[Format Medical Report]
    I --> J[Return Explanation]
```

**Pseudo Code:**

```
ALGORITHM: Generate_Medical_Explanation(attention_map, image, lobe_results, ensemble_conf, 
                                       pneumonia_type, texture, air_bronchogram, 
                                       pleural_effusion, affected_percentage)
INPUT: Various analysis results
OUTPUT: explanation (string), detailed_analysis (string)

BEGIN
    findings = []
    
    // 1. Severity assessment
    IF affected_percentage > 30 THEN
        severity = "Extensive"
    ELSE IF affected_percentage > 15 THEN
        severity = "Moderate"
    ELSE
        severity = "Mild"
    END IF
    
    findings.append(severity + " pneumonia identified")
    
    // 2. Affected lobes
    affected_lobes = []
    FOR EACH lobe IN lobe_results:
        IF lobe_results[lobe]['severity'] != 'low' THEN
            affected_lobes.append(lobe_results[lobe]['full_name'] + " (" + lobe + ")")
        END IF
    END FOR
    
    IF affected_lobes IS NOT EMPTY THEN
        findings.append("Focal opacity identified in " + join(affected_lobes, ", "))
    END IF
    
    // 3. Texture pattern
    IF texture == 'homogeneous' THEN
        findings.append("with homogeneous consolidation")
    ELSE IF texture == 'patchy' THEN
        findings.append("with patchy infiltrates")
    ELSE IF texture == 'interstitial' THEN
        findings.append("with interstitial pattern")
    END IF
    
    // 4. Specific features
    IF air_bronchogram THEN
        findings.append("Air bronchograms present")
    END IF
    
    IF pleural_effusion THEN
        findings.append("Associated pleural effusion noted")
    END IF
    
    // 5. Pattern-based differential
    IF texture == 'interstitial' AND NOT air_bronchogram THEN
        findings.append("Pattern suggests atypical/viral pneumonia")
    ELSE IF texture == 'homogeneous' AND air_bronchogram THEN
        findings.append("Pattern consistent with bacterial pneumonia")
    END IF
    
    // 6. Volume/area information
    findings.append("Affected area: " + affected_percentage + "% of lung field")
    
    // 7. Confidence
    findings.append("AI confidence: " + ensemble_conf + "%")
    
    // 8. Recommendations
    IF severity == "Extensive" THEN
        findings.append("Recommend clinical correlation and consideration for ICU admission")
    ELSE IF severity == "Moderate" THEN
        findings.append("Recommend clinical correlation and initiation of antibiotic therapy")
    ELSE
        findings.append("Recommend clinical correlation and close monitoring")
    END IF
    
    // Combine into report
    explanation = join(findings, ". ") + "."
    
    // Generate detailed analysis
    detailed = "Detailed Analysis:\n"
    detailed += "- Pneumonia Type: " + pneumonia_type + "\n"
    detailed += "- Texture Pattern: " + texture + "\n"
    detailed += "- Air Bronchograms: " + (IF air_bronchogram THEN "Present" ELSE "Absent") + "\n"
    detailed += "- Pleural Effusion: " + (IF pleural_effusion THEN "Present" ELSE "Absent") + "\n"
    detailed += "- Lobe Distribution:\n"
    
    FOR EACH lobe IN lobe_results:
        IF lobe_results[lobe]['severity'] != 'low' THEN
            detailed += "  • " + lobe_results[lobe]['full_name'] + ": " + 
                       lobe_results[lobe]['affected_percentage'] + "% affected (" + 
                       lobe_results[lobe]['severity'] + " severity)\n"
        END IF
    END FOR
    
    RETURN explanation, detailed
END
```

**Time Complexity:** O(n) where n = number of lobes (5)  
**Space Complexity:** O(1)

---

### 5. Patient History Storage Algorithm

**Purpose:** Manage patient scan history with file-based storage

**Algorithm:** JSON-based CRUD Operations

```mermaid
graph TD
    A[Operation Request] --> B{Operation Type?}
    B -->|SAVE| C[Generate Unique ID]
    B -->|GET| D[Load JSON File]
    B -->|UPDATE| E[Find Scan by ID]
    B -->|DELETE| F[Find Scan by ID]
    
    C --> G[Create Scan Folder]
    G --> H[Save Images]
    H --> I[Save Metadata]
    I --> J[Update History JSON]
    
    D --> K[Parse JSON]
    K --> L[Return Scans]
    
    E --> M[Update Fields]
    M --> J
    
    F --> N[Remove from JSON]
    N --> O[Delete Scan Folder]
```

**Pseudo Code:**

```
ALGORITHM: Save_Scan(scan_data)
INPUT: scan_data (dict with scan information)
OUTPUT: saved_scan (dict with generated ID)

BEGIN
    // Load existing history
    history = load_json(history_file)
    
    // Generate unique ID
    timestamp_ms = current_timestamp() * 1000
    random_suffix = random(1000, 9999)
    scan_id = "SCN-" + timestamp_ms + "-" + random_suffix
    
    // Ensure uniqueness
    WHILE scan_id EXISTS IN history:
        timestamp_ms = current_timestamp() * 1000
        random_suffix = random(1000, 9999)
        scan_id = "SCN-" + timestamp_ms + "-" + random_suffix
    END WHILE
    
    // Create scan-specific folder
    scan_folder = scans_dir + "/" + scan_id
    create_directory(scan_folder)
    
    // Prepare scan entry
    scan_entry = {
        'id': scan_id,
        'timestamp': current_iso_timestamp(),
        'date': current_iso_timestamp(),
        'status': scan_data['status'],
        'confidence': scan_data['confidence'],
        'severity': scan_data['severity'],
        'type': scan_data['type'],
        'aiNotes': scan_data['aiNotes'],
        'doctorNotes': scan_data.get('doctorNotes', 'No doctor notes yet.'),
        'originalImagePath': None,
        'heatmapImagePath': None,
        'resultFilePath': None
    }
    
    // Save images if provided
    IF scan_data['originalImage'] IS NOT EMPTY THEN
        image_path = save_image(scan_data['originalImage'], scan_id, 'original')
        scan_entry['originalImagePath'] = image_path
    END IF
    
    IF scan_data['heatmapImage'] IS NOT EMPTY THEN
        heatmap_path = save_image(scan_data['heatmapImage'], scan_id, 'heatmap')
        scan_entry['heatmapImagePath'] = heatmap_path
    END IF
    
    // Save full result JSON
    IF scan_data['fullResult'] IS NOT EMPTY THEN
        result_file = scan_folder + "/result.json"
        save_json(scan_data['fullResult'], result_file)
        scan_entry['resultFilePath'] = "scans/" + scan_id + "/result.json"
    END IF
    
    // Save metadata
    metadata_file = scan_folder + "/metadata.json"
    save_json(scan_entry, metadata_file)
    
    // Add to history (most recent first)
    history.insert(0, scan_entry)
    
    // Save updated history
    save_json(history, history_file)
    
    RETURN scan_entry
END

ALGORITHM: Get_Scan_By_ID(scan_id)
INPUT: scan_id (string)
OUTPUT: scan (dict or None)

BEGIN
    history = load_json(history_file)
    
    FOR EACH scan IN history:
        IF scan['id'] == scan_id THEN
            // Try to load full result if available
            IF scan['resultFilePath'] IS NOT None THEN
                result_path = data_dir + "/" + scan['resultFilePath']
                IF file_exists(result_path) THEN
                    scan['fullResult'] = load_json(result_path)
                END IF
            END IF
            
            RETURN scan
        END IF
    END FOR
    
    RETURN None
END

ALGORITHM: Update_Scan(scan_id, updates)
INPUT: scan_id (string), updates (dict)
OUTPUT: updated_scan (dict or None)

BEGIN
    history = load_json(history_file)
    
    FOR EACH scan IN history:
        IF scan['id'] == scan_id THEN
            // Update fields
            FOR EACH key, value IN updates:
                scan[key] = value
            END FOR
            
            scan['updatedAt'] = current_iso_timestamp()
            
            // Save updated history
            save_json(history, history_file)
            
            // Update metadata file if exists
            metadata_path = scans_dir + "/" + scan_id + "/metadata.json"
            IF file_exists(metadata_path) THEN
                save_json(scan, metadata_path)
            END IF
            
            RETURN scan
        END IF
    END FOR
    
    RETURN None
END

ALGORITHM: Delete_Scan(scan_id)
INPUT: scan_id (string)
OUTPUT: success (boolean)

BEGIN
    history = load_json(history_file)
    original_length = length(history)
    
    // Remove scan from history
    history = filter(history, scan => scan['id'] != scan_id)
    
    IF length(history) < original_length THEN
        // Delete scan folder
        scan_folder = scans_dir + "/" + scan_id
        IF directory_exists(scan_folder) THEN
            delete_directory(scan_folder)
        END IF
        
        // Save updated history
        save_json(history, history_file)
        
        RETURN True
    END IF
    
    RETURN False
END
```

**Time Complexity:**
- Save: O(1) amortized (JSON load/save is O(n) but n is typically small)
- Get: O(n) where n = number of scans
- Update: O(n)
- Delete: O(n)

**Space Complexity:** O(n) where n = number of scans

---

## Flow Charts

### Main Analysis Flow

```mermaid
flowchart TD
    Start([User Uploads X-ray]) --> Validate{Valid Image?}
    Validate -->|No| Error([Return Error])
    Validate -->|Yes| Preprocess[Preprocess Image]
    
    Preprocess --> Ensemble[Run 5-Model Ensemble]
    Ensemble --> GetConfidence[Calculate Ensemble Confidence]
    GetConfidence --> DetermineType[Determine Pneumonia Type]
    
    DetermineType --> GenerateAttention[Generate Attention Maps]
    GenerateAttention --> CombineAttention[Combine Weighted Attention Maps]
    
    CombineAttention --> AnalyzeLobes[Map Anatomical Lobes]
    AnalyzeLobes --> AnalyzeTexture[Analyze Texture Patterns]
    AnalyzeTexture --> DetectFeatures[Detect Medical Features]
    
    DetectFeatures --> GetRegions[Get Infected Regions]
    GetRegions --> PredictComplications[Predict Complications]
    PredictComplications --> Generate3D{Confidence > 30%?}
    
    Generate3D -->|Yes| Reconstruct3D[3D Volume Reconstruction]
    Generate3D -->|No| Skip3D[Skip 3D Reconstruction]
    
    Reconstruct3D --> GenerateExplanation
    Skip3D --> GenerateExplanation[Generate Medical Explanation]
    
    GenerateExplanation --> MatchGuidelines[Match Medical Guidelines]
    MatchGuidelines --> GenerateProtocol[Generate Treatment Protocol]
    
    GenerateProtocol --> GenerateViz[Generate Visualizations]
    GenerateViz --> SaveHistory{Save to History?}
    
    SaveHistory -->|Yes| SaveScan[Save Scan Data]
    SaveHistory -->|No| ReturnResults
    SaveScan --> ReturnResults[Return Complete Results]
    
    ReturnResults --> End([End])
    Error --> End
```

### API Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Flask API
    participant Detector
    participant 3D Reconstructor
    participant Medical Explainer
    participant Guidelines Matcher
    participant History Storage
    
    Client->>Flask API: POST /api/analyze (base64 image)
    Flask API->>Flask API: Decode base64 image
    Flask API->>Flask API: Save to temp file
    Flask API->>Detector: analyze_xray(image_path)
    
    Detector->>Detector: ensemble_prediction()
    Detector->>Detector: generate_attention_maps()
    Detector->>Detector: get_infected_regions()
    Detector->>Detector: predict_complications()
    
    Detector->>3D Reconstructor: reconstruct_3d_lung_volume()
    3D Reconstructor-->>Detector: 3D data
    
    Detector->>Medical Explainer: generate_medical_explanation()
    Medical Explainer-->>Detector: explanation
    
    Detector->>Guidelines Matcher: match_findings_to_guidelines()
    Guidelines Matcher-->>Detector: guidelines
    
    Detector-->>Flask API: analysis_result
    
    Flask API->>History Storage: save_scan()
    History Storage-->>Flask API: saved_scan
    
    Flask API->>Flask API: Clean up temp file
    Flask API-->>Client: JSON response
```

### 3D Reconstruction Flow

```mermaid
flowchart TD
    Start([X-ray + Attention Map]) --> Resize[Resize to 256x256]
    Resize --> Normalize[Normalize Intensity 0-1]
    Normalize --> Classify[Classify Pixels by Intensity]
    
    Classify --> Consolidation{Pneumonia?}
    Classify --> Normal{Normal Lung?}
    Classify --> Bone{Bone?}
    Classify --> Air{Air?}
    
    Consolidation -->|Yes| Depth1[Depth = -ln(I)/μ_consolidation]
    Normal -->|Yes| Depth2[Depth = -ln(I)/μ_lung]
    Bone -->|Yes| Depth3[Depth = -ln(I)/μ_bone]
    Air -->|Yes| Depth4[Depth = -ln(I)/μ_air]
    
    Depth1 --> Combine[Combine Depth Maps]
    Depth2 --> Combine
    Depth3 --> Combine
    Depth4 --> Combine
    
    Combine --> Smooth[Gaussian Smoothing]
    Smooth --> CreatePoints[Create 3D Point Cloud]
    
    CreatePoints --> BuildVolume[Build Volume Grid]
    BuildVolume --> MarchingCubes[Marching Cubes Algorithm]
    MarchingCubes --> CalculateVolume[Calculate Volume from Mesh]
    
    CalculateVolume --> Visualize[Generate 3D Visualization]
    Visualize --> Return([Return 3D Data])
```

---

## Data Structures

### 1. Analysis Result Structure

```python
AnalysisResult = {
    'ensembleConfidence': float,          # 0-100
    'diagnosis': string,                  # "PNEUMONIA DETECTED" | "NORMAL"
    'pneumoniaType': string,              # "BACTERIAL" | "VIRAL" | "NORMAL"
    'severity': string,                   # "CRITICAL" | "SEVERE" | "MODERATE" | "MILD"
    
    'models': {
        'primary': {
            'confidence': float,
            'label': string
        },
        # ... other models
    },
    
    'affectedAreas': {
        'critical': {
            'percentage': float,
            'zones': int
        },
        'highRisk': {...},
        'moderate': {...},
        'total': float
    },
    
    'complications': {
        'ardsRisk': float,
        'sepsisRisk': float,
        'icuAdmission': float,
        'ventilationNeed': float,
        'mortalityRisk': string,
        'mortalityScore': float,
        'estimatedLOS': int
    },
    
    'visualizations': {
        'overlay': string,                # base64 image
        'heatmap': string,
        'attention_rollout': string,
        'lung_3d': string
    },
    
    'lung3D': {
        'infected_volume_ml': float,
        'total_lung_volume_ml': float,
        'infection_percentage_volume': float,
        'visualization': string,
        'point_cloud': {
            'points': [[float, float, float], ...],
            'colors': [[float, float, float], ...]
        },
        'mesh': {
            'vertices': [[float, float, float], ...],
            'faces': [[int, int, int], ...]
        }
    },
    
    'medicalExplanation': {
        'summary': string,
        'detailed': string,
        'texture': string,
        'airBronchogram': boolean,
        'pleuralEffusion': boolean
    },
    
    'lobeAnalysis': {
        'RUL': {
            'full_name': string,
            'mean_attention': float,
            'max_attention': float,
            'affected_percentage': float,
            'severity': string
        },
        # ... other lobes
    },
    
    'medicalGuidelines': {
        'guidelines': [
            {
                'source': string,
                'evidence': [string],
                'url': string,
                'evidence_level': string,
                'type': string
            },
            ...
        ],
        'treatmentProtocol': {
            'severity': string,
            'recommendations': [string],
            'antibiotics': [
                {
                    'drug': string,
                    'dose': string,
                    'frequency': string,
                    'rationale': string
                },
                ...
            ],
            'monitoring': [string],
            'follow_up': [string],
            'duration': string
        }
    },
    
    'recommendations': [string]
}
```

### 2. Scan History Structure

```python
Scan = {
    'id': string,                          # "SCN-{timestamp}-{random}"
    'timestamp': string,                   # ISO format
    'date': string,                        # ISO format
    'status': string,                      # "PNEUMONIA" | "NORMAL"
    'confidence': float,                   # 0-100
    'severity': string,                    # "CRITICAL" | "SEVERE" | "MODERATE" | "MILD"
    'type': string,                        # "BACTERIAL" | "VIRAL" | "Unknown"
    'aiNotes': string,
    'doctorNotes': string,
    'originalImage': string,                # base64 (optional, may be in file)
    'heatmapImage': string,                # base64 (optional)
    'originalImagePath': string,            # "scans/{id}/original.png"
    'heatmapImagePath': string,            # "scans/{id}/heatmap.png"
    'resultFilePath': string,              # "scans/{id}/result.json"
    'fullResult': AnalysisResult            # Complete analysis result
}
```

### 3. Attention Map Structure

```python
AttentionMap = numpy.ndarray  # Shape: (512, 512), dtype: float32, range: [0, 1]
```

### 4. Depth Map Structure

```python
DepthMap = numpy.ndarray      # Shape: (256, 256), dtype: float32, units: cm, range: [0.5, 30.0]
```

---

## Algorithm Complexity Analysis

| Algorithm | Time Complexity | Space Complexity | Notes |
|-----------|----------------|------------------|-------|
| Ensemble Prediction | O(n × m) | O(n + k) | n = models (5), m = image processing, k = model memory |
| Attention Map Generation | O(p² × h × l) | O(p² × h × l) | p = patches, h = heads, l = layers |
| 3D Reconstruction | O(h × w × d) | O(h × w × d + p) | h, w = image size, d = depth, p = points |
| Medical Explanation | O(n) | O(1) | n = number of lobes (5) |
| History Save | O(1) amortized | O(1) | JSON operations |
| History Get | O(n) | O(n) | n = number of scans |
| History Update | O(n) | O(1) | n = number of scans |
| History Delete | O(n) | O(1) | n = number of scans |

---

## Review and Recommendations

### Strengths

1. **Modular Architecture**: Well-separated concerns with dedicated modules for 3D reconstruction, medical explanation, and guidelines matching.

2. **Ensemble Approach**: Using 5 models with weighted averaging improves accuracy and robustness.

3. **Comprehensive Analysis**: System provides multiple analysis dimensions (2D attention, 3D volume, medical features, guidelines).

4. **Medical Integration**: Incorporates anatomical lobe mapping, texture analysis, and evidence-based guidelines.

### Areas for Improvement

1. **Performance Optimization**:
   - **Issue**: 3D reconstruction is computationally expensive (O(h × w × d))
   - **Recommendation**: 
     - Use GPU acceleration for depth estimation
     - Implement adaptive resolution (lower resolution for initial view, higher for detail)
     - Cache intermediate results

2. **Scalability**:
   - **Issue**: File-based storage doesn't scale well for large datasets
   - **Recommendation**:
     - Migrate to database (PostgreSQL/MongoDB) for production
     - Implement pagination for history retrieval
     - Add indexing on scan_id and timestamp

3. **Error Handling**:
   - **Issue**: Some algorithms may fail silently
   - **Recommendation**:
     - Add comprehensive try-catch blocks
     - Implement fallback mechanisms
     - Log errors for debugging

4. **Memory Management**:
   - **Issue**: Large images and 3D data can consume significant memory
   - **Recommendation**:
     - Implement image compression before storage
     - Use streaming for large file operations
     - Add memory limits and cleanup

5. **Algorithm Accuracy**:
   - **Issue**: Depth estimation from 2D X-ray is inherently limited
   - **Recommendation**:
     - Validate 3D reconstruction against CT scans (if available)
     - Use machine learning for depth estimation instead of physics-based approach
     - Consider multi-view X-ray reconstruction

6. **Security**:
   - **Issue**: No authentication/authorization
   - **Recommendation**:
     - Implement user authentication
     - Add role-based access control
     - Encrypt sensitive medical data
     - Implement audit logging

7. **Testing**:
   - **Recommendation**:
     - Add unit tests for each algorithm
     - Implement integration tests for API endpoints
     - Add performance benchmarks
     - Validate against medical datasets

8. **Documentation**:
   - **Recommendation**:
     - Add inline code documentation
     - Document API endpoints with OpenAPI/Swagger
     - Create user guide for medical professionals

### Critical Path Analysis

The main analysis pipeline has the following critical path:

```
Image Upload → Ensemble Prediction → Attention Generation → 3D Reconstruction → Medical Analysis → Response
```

**Bottlenecks:**
1. Ensemble Prediction: ~2-5 seconds (5 models × 0.4-1s each)
2. 3D Reconstruction: ~3-8 seconds (most expensive)
3. Medical Guidelines Search: ~1-3 seconds (PubMed API calls)

**Total Estimated Time:** 6-16 seconds per analysis

**Optimization Priority:**
1. Parallelize model predictions (currently sequential)
2. Cache PubMed results
3. Optimize 3D reconstruction (adaptive resolution)

---

## Conclusion

The low-level design demonstrates a sophisticated medical AI system with multiple advanced algorithms. The architecture is modular and extensible. Key recommendations focus on performance optimization, scalability improvements, and production readiness enhancements.

**Overall Assessment:** ⭐⭐⭐⭐ (4/5)

The system is well-designed for research/prototype use. For production deployment, implement the recommended improvements, particularly around scalability, security, and performance optimization.

---

*Document Generated: 2024*  
*System: DeepBreath AI - Pneumonia Detection System*

{
  "success": true,
  "ensembleConfidence": 87.5, // float [0-100]
  "diagnosis": "PNEUMONIA DETECTED", // string
  "pneumoniaType": "BACTERIAL", // BACTERIAL|VIRAL|NORMAL
  "severity": "MODERATE", // CRITICAL|SEVERE|MODERATE|MILD
  "models": { ... }, // Detailed model confidence
  "affectedAreas": { ... }, // Percentage and zones affected
  "complications": { ... }, // Risk assessment for ARDS, Sepsis, etc.
  "infectionPrediction": { ... }, // Current and projected infection rates
  "visualizations": { ... }, // Base64 encoded images (overlay, heatmap, 3D)
  "lung3D": { // 3D reconstruction data
    "infected_volume_ml": 245.7,
    "total_lung_volume_ml": 1250.5,
    "infection_percentage_volume": 19.6,
    "point_cloud": { ... },
    "mesh": { ... }
  },
  "medicalExplanation": { // AI-generated report
    "summary": "Moderate pneumonia identified...",
    "detailed": "Detailed Analysis:\\n...",
    "texture": "patchy",
    "airBronchogram": true
  },
  "lobeAnalysis": { ... }, // Per-lobe severity and affected percentage
  "medicalGuidelines": { ... }, // Evidence-based treatment protocols
  "recommendations": [ ... ], // Actionable clinical recommendations
  "whatIfScenarios": [ ... ], // Prognostic scenarios
  "scanId": "SCN-1764503885463-3183"
}


{
  "id": "SCN-1764503885463-3183",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "date": "2024-01-15T10:30:45.123Z",
  "status": "PNEUMONIA",
  "confidence": 87.5,
  "severity": "MODERATE",
  "type": "BACTERIAL",
  "aiNotes": "Moderate pneumonia identified...",
  "doctorNotes": "Patient responding well to treatment",
  "originalImagePath": "scans/SCN-.../original.png",
  "heatmapImagePath": "scans/SCN-.../heatmap.png",
  "resultFilePath": "scans/SCN-.../result.json",
  "fullResult": { ... } // Full AnalysisResult object
}