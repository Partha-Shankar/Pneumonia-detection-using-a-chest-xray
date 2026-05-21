# Patient History API Documentation

## Overview
The backend now includes full patient history storage and retrieval functionality. All X-ray analysis results are automatically saved to backend storage when analyzed.

## Storage Structure
- **Data Directory**: `backend/data/`
- **History File**: `backend/data/patient_history.json`
- **Images Directory**: `backend/data/images/`

## API Endpoints

### 1. Get All History
**GET** `/api/history`

Returns all patient scans in chronological order (most recent first).

**Response:**
```json
{
  "success": true,
  "scans": [
    {
      "id": "SCN-1234567890",
      "timestamp": "2024-01-15T10:30:00",
      "date": "2024-01-15T10:30:00",
      "status": "PNEUMONIA",
      "confidence": 94.2,
      "severity": "Moderate",
      "type": "Viral Pneumonia",
      "originalImage": "base64...",
      "heatmapImage": "base64...",
      "originalImagePath": "images/SCN-1234567890_original.png",
      "heatmapImagePath": "images/SCN-1234567890_heatmap.png",
      "aiNotes": "AI analysis completed.",
      "doctorNotes": "No doctor notes yet.",
      "fullResult": { /* complete analysis result */ }
    }
  ],
  "count": 1
}
```

### 2. Get Specific Scan
**GET** `/api/history/<scan_id>`

Returns detailed information for a specific scan.

**Response:**
```json
{
  "success": true,
  "scan": {
    "id": "SCN-1234567890",
    "timestamp": "2024-01-15T10:30:00",
    "status": "PNEUMONIA",
    "confidence": 94.2,
    "fullResult": { /* complete analysis result */ }
  }
}
```

### 3. Save New Scan
**POST** `/api/history`

Manually save a scan to history (usually done automatically by `/api/analyze`).

**Request Body:**
```json
{
  "status": "PNEUMONIA",
  "confidence": 94.2,
  "severity": "Moderate",
  "type": "Viral Pneumonia",
  "originalImage": "base64...",
  "heatmapImage": "base64...",
  "aiNotes": "AI analysis completed.",
  "fullResult": { /* analysis result */ }
}
```

**Response:**
```json
{
  "success": true,
  "scan": {
    "id": "SCN-1234567890",
    "timestamp": "2024-01-15T10:30:00",
    ...
  }
}
```

### 4. Update Scan
**PUT** `/api/history/<scan_id>`

Update a scan (e.g., add doctor notes).

**Request Body:**
```json
{
  "doctorNotes": "Patient responding well to treatment."
}
```

**Response:**
```json
{
  "success": true,
  "scan": {
    "id": "SCN-1234567890",
    "doctorNotes": "Patient responding well to treatment.",
    "updatedAt": "2024-01-15T11:00:00"
  }
}
```

### 5. Delete Scan
**DELETE** `/api/history/<scan_id>`

Delete a scan and its associated images.

**Response:**
```json
{
  "success": true,
  "message": "Scan SCN-1234567890 deleted successfully"
}
```

### 6. Get Scan Image
**GET** `/api/history/<scan_id>/image/<image_type>`

Get an image file for a scan. `image_type` can be `original` or `heatmap`.

**Response:** PNG image file or JSON with base64 fallback.

## Automatic Saving

The `/api/analyze` endpoint automatically saves scans to history by default. To disable automatic saving, include `"saveToHistory": false` in the request:

```json
{
  "image": "base64...",
  "saveToHistory": false
}
```

When a scan is saved, the response includes a `scanId` field:

```json
{
  "success": true,
  "scanId": "SCN-1234567890",
  "diagnosis": "PNEUMONIA DETECTED",
  ...
}
```

## Features

✅ **Automatic Storage**: All X-ray analyses are automatically saved to backend storage
✅ **Image Storage**: Original and heatmap images are saved to disk
✅ **Full Result Storage**: Complete analysis results are stored for later retrieval
✅ **RESTful API**: Full CRUD operations for patient history
✅ **JSON Storage**: Simple JSON file-based storage (can be migrated to database later)
✅ **Image Serving**: Images can be retrieved via API endpoints

## Storage Location

All data is stored in the `backend/data/` directory:
- `patient_history.json` - History data
- `images/` - Image files (PNG format)

**Note**: The `data/` directory is gitignored and should not be committed to version control.

