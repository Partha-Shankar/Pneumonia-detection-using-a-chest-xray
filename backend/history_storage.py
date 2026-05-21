# ==============================================================================
# history_storage.py - Patient History Storage Management
# ==============================================================================
import json
import os
from datetime import datetime
from typing import Dict, List, Optional, Any
import base64
import numpy as np

class HistoryStorage:
    """Manages patient history storage using JSON file"""
    
    def __init__(self, storage_dir='data', history_file='patient_history.json'):
        """
        Initialize storage
        
        Args:
            storage_dir: Directory to store data files
            history_file: JSON file name for history
        """
        self.storage_dir = storage_dir
        self.history_file = os.path.join(storage_dir, history_file)
        self.images_dir = os.path.join(storage_dir, 'images')
        self.scans_dir = os.path.join(storage_dir, 'scans')
        
        # Create directories if they don't exist
        os.makedirs(storage_dir, exist_ok=True)
        os.makedirs(self.images_dir, exist_ok=True)
        os.makedirs(self.scans_dir, exist_ok=True)
        
        # Initialize history file if it doesn't exist
        if not os.path.exists(self.history_file):
            self._save_history([])
    
    def _load_history(self) -> List[Dict]:
        """Load history from JSON file"""
        try:
            with open(self.history_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return []
    
    def _make_json_serializable(self, obj: Any) -> Any:
        """Convert numpy types and other non-serializable objects to JSON-compatible types"""
        if isinstance(obj, dict):
            return {k: self._make_json_serializable(v) for k, v in obj.items()}
        elif isinstance(obj, list):
            return [self._make_json_serializable(item) for item in obj]
        elif isinstance(obj, (np.integer, np.int64, np.int32, np.int8, np.int16)):
            return int(obj)
        elif isinstance(obj, (np.floating, np.float64, np.float32, np.float16)):
            return float(obj)
        elif isinstance(obj, (np.bool_, bool)):
            return bool(obj)
        elif isinstance(obj, np.ndarray):
            return obj.tolist()
        elif isinstance(obj, (datetime,)):
            return obj.isoformat()
        else:
            return obj
    
    def _save_history(self, history: List[Dict]):
        """Save history to JSON file"""
        # Make sure all data is JSON serializable
        serializable_history = [self._make_json_serializable(scan) for scan in history]
        with open(self.history_file, 'w', encoding='utf-8') as f:
            json.dump(serializable_history, f, indent=2, ensure_ascii=False, default=str)
    
    def _save_image(self, image_base64: str, scan_id: str, image_type: str = 'original') -> str:
        """
        Save image to disk in scan-specific folder and return file path
        
        Args:
            image_base64: Base64 encoded image
            scan_id: Unique scan ID
            image_type: Type of image (original, heatmap, etc.)
        
        Returns:
            Relative file path
        """
        try:
            # Remove data URL prefix if present
            if ',' in image_base64:
                image_base64 = image_base64.split(',')[1]
            
            # Create scan-specific folder
            scan_folder = os.path.join(self.scans_dir, scan_id)
            os.makedirs(scan_folder, exist_ok=True)
            
            # Decode and save
            image_bytes = base64.b64decode(image_base64)
            filename = f"{image_type}.png"
            filepath = os.path.join(scan_folder, filename)
            
            with open(filepath, 'wb') as f:
                f.write(image_bytes)
            
            # Return relative path for API responses
            return f"scans/{scan_id}/{filename}"
        except Exception as e:
            print(f"Error saving image: {e}")
            import traceback
            traceback.print_exc()
            # Return base64 if file save fails
            return image_base64
    
    def save_scan(self, scan_data: Dict) -> Dict:
        """
        Save a new scan to history with all data in scan-specific folder
        
        Args:
            scan_data: Scan data dictionary
        
        Returns:
            Saved scan with generated ID
        """
        history = self._load_history()
        
        # Generate unique ID with better uniqueness (timestamp + random)
        import random
        if not scan_data.get('id'):
            timestamp_ms = int(datetime.now().timestamp() * 1000)
            random_suffix = random.randint(1000, 9999)
            scan_id = f"SCN-{timestamp_ms}-{random_suffix}"
        else:
            scan_id = scan_data.get('id')
        
        # Ensure ID doesn't already exist (very unlikely but check anyway)
        while any(s.get('id') == scan_id for s in history):
            timestamp_ms = int(datetime.now().timestamp() * 1000)
            random_suffix = random.randint(1000, 9999)
            scan_id = f"SCN-{timestamp_ms}-{random_suffix}"
        
        # Create scan-specific folder with ID as folder name
        scan_folder = os.path.join(self.scans_dir, scan_id)
        os.makedirs(scan_folder, exist_ok=True)
        print(f"📁 Created scan folder: {scan_folder}")
        
        # Prepare scan entry with all fields
        scan_entry = {
            'id': scan_id,
            'timestamp': datetime.now().isoformat(),
            'date': datetime.now().isoformat(),
            'status': scan_data.get('status', 'UNKNOWN'),
            'confidence': float(scan_data.get('confidence', 0)),
            'severity': scan_data.get('severity', 'None'),
            'type': scan_data.get('type', 'Unknown'),
            'aiNotes': scan_data.get('aiNotes', 'AI analysis completed.'),
            'doctorNotes': scan_data.get('doctorNotes', 'No doctor notes yet.'),
            'originalImage': scan_data.get('originalImage', ''),
            'heatmapImage': scan_data.get('heatmapImage', ''),
            'fullResult': scan_data.get('fullResult', {}),
            # Add path references (will be set below)
            'originalImagePath': None,
            'heatmapImagePath': None,
            'resultFilePath': None,
        }
        
        # Save images to disk if provided
        if scan_data.get('originalImage'):
            try:
                image_path = self._save_image(scan_data['originalImage'], scan_id, 'original')
                scan_entry['originalImagePath'] = image_path
                print(f"  ✓ Saved original image to: {image_path}")
            except Exception as e:
                print(f"  ⚠️ Warning: Could not save original image: {e}")
        
        if scan_data.get('heatmapImage'):
            try:
                heatmap_path = self._save_image(scan_data['heatmapImage'], scan_id, 'heatmap')
                scan_entry['heatmapImagePath'] = heatmap_path
                print(f"  ✓ Saved heatmap image to: {heatmap_path}")
            except Exception as e:
                print(f"  ⚠️ Warning: Could not save heatmap image: {e}")
        
        # Save full result data as JSON in scan folder
        if scan_data.get('fullResult'):
            result_file = os.path.join(scan_folder, 'result.json')
            try:
                serialized_result = self._make_json_serializable(scan_data['fullResult'])
                with open(result_file, 'w', encoding='utf-8') as f:
                    json.dump(serialized_result, f, indent=2, ensure_ascii=False, default=str)
                scan_entry['resultFilePath'] = f"scans/{scan_id}/result.json"
                print(f"  ✓ Saved result.json to: {result_file}")
            except Exception as e:
                print(f"  ⚠️ Warning: Could not save result.json: {e}")
                import traceback
                traceback.print_exc()
        
        # Save scan metadata as JSON
        metadata_file = os.path.join(scan_folder, 'metadata.json')
        try:
            metadata = {
                'id': scan_id,
                'timestamp': scan_entry['timestamp'],
                'date': scan_entry['date'],
                'status': scan_entry['status'],
                'confidence': scan_entry['confidence'],
                'severity': scan_entry['severity'],
                'type': scan_entry['type'],
                'aiNotes': scan_entry['aiNotes'],
                'doctorNotes': scan_entry['doctorNotes'],
                'originalImagePath': scan_entry.get('originalImagePath'),
                'heatmapImagePath': scan_entry.get('heatmapImagePath'),
                'resultFilePath': scan_entry.get('resultFilePath'),
            }
            with open(metadata_file, 'w', encoding='utf-8') as f:
                json.dump(metadata, f, indent=2, ensure_ascii=False, default=str)
            print(f"  ✓ Saved metadata.json to: {metadata_file}")
        except Exception as e:
            print(f"  ⚠️ Warning: Could not save metadata.json: {e}")
        
        # Add to beginning of history (most recent first)
        history.insert(0, scan_entry)
        
        # Save updated history
        self._save_history(history)
        
        print(f"✅ Saved scan {scan_id} to history in folder: {scan_folder}")
        return scan_entry
    
    def get_all_scans(self) -> List[Dict]:
        """Get all scans from history"""
        return self._load_history()
    
    def get_scan_by_id(self, scan_id: str) -> Optional[Dict]:
        """Get a specific scan by ID"""
        history = self._load_history()
        for scan in history:
            if scan.get('id') == scan_id:
                return scan
        return None
    
    def update_scan(self, scan_id: str, updates: Dict) -> Optional[Dict]:
        """
        Update a scan
        
        Args:
            scan_id: Scan ID to update
            updates: Dictionary of fields to update
        
        Returns:
            Updated scan or None if not found
        """
        history = self._load_history()
        
        for scan in history:
            if scan.get('id') == scan_id:
                # Update fields
                scan.update(updates)
                scan['updatedAt'] = datetime.now().isoformat()
                
                # Save updated history
                self._save_history(history)
                
                print(f"✅ Updated scan {scan_id}")
                return scan
        
        return None
    
    def delete_scan(self, scan_id: str) -> bool:
        """
        Delete a scan
        
        Args:
            scan_id: Scan ID to delete
        
        Returns:
            True if deleted, False if not found
        """
        history = self._load_history()
        original_length = len(history)
        
        # Remove scan
        history = [scan for scan in history if scan.get('id') != scan_id]
        
        if len(history) < original_length:
            # Delete associated image files
            try:
                for filename in os.listdir(self.images_dir):
                    if filename.startswith(scan_id):
                        filepath = os.path.join(self.images_dir, filename)
                        if os.path.exists(filepath):
                            os.remove(filepath)
            except Exception as e:
                print(f"Warning: Error deleting image files: {e}")
            
            # Save updated history
            self._save_history(history)
            
            print(f"✅ Deleted scan {scan_id}")
            return True
        
        return False
    
    def get_image_path(self, scan_id: str, image_type: str = 'original') -> Optional[str]:
        """Get full path to an image file (check scan folder first, then legacy images folder)"""
        # Try scan-specific folder first
        scan_folder = os.path.join(self.scans_dir, scan_id)
        scan_filepath = os.path.join(scan_folder, f"{image_type}.png")
        if os.path.exists(scan_filepath):
            return scan_filepath
        
        # Fallback to legacy images folder
        filename = f"{scan_id}_{image_type}.png"
        filepath = os.path.join(self.images_dir, filename)
        if os.path.exists(filepath):
            return filepath
        return None

