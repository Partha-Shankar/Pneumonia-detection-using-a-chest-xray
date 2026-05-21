# ==============================================================================
# routes.py - API Routes for Pneumonia Detection System
# ==============================================================================
from flask import request, jsonify, send_file
from PIL import Image
from io import BytesIO
import base64
import tempfile
import os
import traceback
from history_storage import HistoryStorage
from datetime import datetime

def register_routes(app, detector):
    """Register all API routes"""
    
    # Initialize history storage
    history_storage = HistoryStorage()
    
    @app.route('/api/analyze', methods=['POST'])
    def analyze_image():
        """Main Endpoint: Complete X-ray analysis"""
        try:
            data = request.get_json()
            if not data or 'image' not in data:
                return jsonify({'error': 'No image provided'}), 400
            
            # Decode Base64 Image
            image_data = data['image']
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            
            image_bytes = base64.b64decode(image_data)
            image = Image.open(BytesIO(image_bytes)).convert('RGB')
            
            print(f"📥 Received image: {image.size}")
            
            # Save to temp file
            with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as temp_file:
                temp_path = temp_file.name
            image.save(temp_path)
            
            # Run Analysis
            print("🧠 Running AI analysis...")
            analysis_result = detector.analyze_xray(temp_path)
            
            # Fallback for what-if if empty
            if not analysis_result.get('whatIfScenarios'):
                analysis_result['whatIfScenarios'] = []
            
            # Construct Response
            response = {
                'success': True,
                'ensembleConfidence': round(analysis_result['ensembleConfidence'], 1),
                'diagnosis': analysis_result['diagnosis'],
                'pneumoniaType': analysis_result['pneumoniaType'],
                'severity': analysis_result['severity'],
                'affectedPercentage': analysis_result['affectedAreas']['total'],
                
                # Model results
                'models': {
                    key: {
                        'confidence': result['confidence'],
                        'label': result['label']
                    }
                    for key, result in analysis_result['models'].items()
                },
                
                # Affected areas
                'affectedAreas': analysis_result['affectedAreas'],
                
                # Complications
                'complications': analysis_result['complications'],
                
                # Infection prediction
                'infectionPrediction': analysis_result['infectionPrediction'],
                
                # What-if scenarios
                'whatIfScenarios': analysis_result['whatIfScenarios'],
                
                # Visualizations
                'visualizations': analysis_result['visualizations'],
                
                # Recommendations
                'recommendations': analysis_result['recommendations'],
                
                # 3D Lung Volume Reconstruction
                'lung3D': analysis_result.get('lung3D'),
                
                # Medical Explanation
                'medicalExplanation': analysis_result.get('medicalExplanation'),
                'lobeAnalysis': analysis_result.get('lobeAnalysis'),
                
                # Medical Guidelines
                'medicalGuidelines': analysis_result.get('medicalGuidelines')
            }
            
            # Clean up
            try:
                if os.path.exists(temp_path):
                    os.remove(temp_path)
            except Exception as cleanup_e:
                print(f"Warning: Cleanup failed: {cleanup_e}")
            
            # Convert NumPy types to Python native types for JSON serialization
            def make_json_serializable(obj):
                import numpy as np
                if isinstance(obj, dict):
                    return {k: make_json_serializable(v) for k, v in obj.items()}
                elif isinstance(obj, list):
                    return [make_json_serializable(item) for item in obj]
                elif isinstance(obj, (np.integer, np.int64, np.int32, np.int8, np.int16)):
                    return int(obj)
                elif isinstance(obj, (np.floating, np.float64, np.float32, np.float16)):
                    return float(obj)
                elif isinstance(obj, (np.bool_, bool)):
                    return bool(obj)
                elif isinstance(obj, np.ndarray):
                    return obj.tolist()
                else:
                    return obj
            
            response = make_json_serializable(response)
            
            # Optionally save to backend storage if requested
            if data.get('saveToHistory', True):
                try:
                    # Extract visualization images
                    visualizations = analysis_result.get('visualizations', {})
                    heatmap_image = visualizations.get('overlay') or visualizations.get('heatmap') or ''
                    
                    # Prepare scan data for storage
                    scan_data = {
                        'status': 'PNEUMONIA' if analysis_result['diagnosis'] == 'PNEUMONIA DETECTED' else 'NORMAL',
                        'confidence': round(analysis_result['ensembleConfidence'], 1),
                        'severity': analysis_result['severity'],
                        'type': analysis_result['pneumoniaType'],
                        'originalImage': image_data,  # Original base64 image
                        'heatmapImage': heatmap_image,
                        'aiNotes': analysis_result.get('medicalExplanation', {}).get('summary', 'AI analysis completed.'),
                        'fullResult': make_json_serializable(response)  # Save full response (already serialized)
                    }
                    
                    # Save to backend storage
                    saved_scan = history_storage.save_scan(scan_data)
                    response['scanId'] = saved_scan['id']
                    print(f"💾 Saved scan {saved_scan['id']} to backend storage")
                except Exception as save_error:
                    print(f"⚠️ Warning: Failed to save to history: {save_error}")
                    # Don't fail the request if saving fails
            
            print("📤 Analysis complete! Sending response.")
            return jsonify(response)
            
        except Exception as e:
            print(f"❌ Error during processing: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/3d/reconstruct', methods=['POST'])
    def reconstruct_3d():
        """Dedicated endpoint for 3D lung reconstruction"""
        try:
            data = request.get_json()
            if not data or 'image' not in data:
                return jsonify({'error': 'No image provided'}), 400
            
            # Decode image
            image_data = data['image']
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            
            image_bytes = base64.b64decode(image_data)
            image = Image.open(BytesIO(image_bytes)).convert('RGB')
            
            # Get attention map if provided, otherwise use default
            attention_map = None
            if 'attention_map' in data:
                # Decode attention map if provided
                pass  # TODO: Handle attention map decoding
            
            # For now, we need to run full analysis to get attention map
            with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as temp_file:
                temp_path = temp_file.name
            image.save(temp_path)
            
            # Get attention map from full analysis
            analysis_result = detector.analyze_xray(temp_path)
            # Extract attention map from analysis (would need to modify analyze_xray to return it)
            
            # Use 3D reconstructor
            # This is a simplified version - in practice, you'd want to extract attention map
            return jsonify({
                'error': '3D reconstruction requires attention map. Use /api/analyze endpoint instead.'
            }), 400
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/medical/explanation', methods=['POST'])
    def get_medical_explanation():
        """Get medical explanation for analysis results"""
        try:
            data = request.get_json()
            if not data or 'analysis_id' not in data:
                return jsonify({'error': 'Analysis ID required'}), 400
            
            # In a real system, you'd store analysis results and retrieve by ID
            # For now, return a message
            return jsonify({
                'message': 'Medical explanation is included in /api/analyze response',
                'note': 'Use /api/analyze endpoint to get complete analysis including medical explanations'
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/medical/guidelines', methods=['POST'])
    def get_medical_guidelines():
        """Get medical guidelines for diagnosis"""
        try:
            data = request.get_json()
            if not data:
                return jsonify({'error': 'Request data required'}), 400
            
            diagnosis = data.get('diagnosis', 'PNEUMONIA DETECTED')
            severity = data.get('severity', 'MODERATE')
            pneumonia_type = data.get('pneumoniaType', 'BACTERIAL')
            affected_percentage = data.get('affectedPercentage', 0)
            complications = data.get('complications', {})
            
            # Use guidelines matcher
            guidelines = detector.guidelines_matcher.match_findings_to_guidelines(
                diagnosis, severity, pneumonia_type, affected_percentage, complications
            )
            
            treatment_protocol = detector.guidelines_matcher.generate_evidence_based_treatment(
                {
                    'diagnosis': diagnosis,
                    'severity': severity,
                    'pneumoniaType': pneumonia_type,
                    'affectedAreas': {'total': affected_percentage},
                    'complications': complications
                },
                guidelines
            )
            
            return jsonify({
                'success': True,
                'guidelines': guidelines,
                'treatmentProtocol': treatment_protocol
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/visualizations', methods=['POST'])
    def get_visualizations():
        """Get visualizations for an analysis"""
        try:
            data = request.get_json()
            if not data or 'image' not in data:
                return jsonify({'error': 'No image provided'}), 400
            
            # Run full analysis to get visualizations
            image_data = data['image']
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            
            image_bytes = base64.b64decode(image_data)
            image = Image.open(BytesIO(image_bytes)).convert('RGB')
            
            with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as temp_file:
                temp_path = temp_file.name
            image.save(temp_path)
            
            analysis_result = detector.analyze_xray(temp_path)
            
            # Clean up
            try:
                if os.path.exists(temp_path):
                    os.remove(temp_path)
            except:
                pass
            
            return jsonify({
                'success': True,
                'visualizations': analysis_result.get('visualizations', {})
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/health', methods=['GET'])
    def health_check():
        """Health check endpoint"""
        return jsonify({
            'status': 'healthy',
            'models_loaded': len(detector.models) > 0
        })
    
    # ============================================================================
    # PATIENT HISTORY ENDPOINTS
    # ============================================================================
    
    @app.route('/api/history', methods=['GET'])
    def get_history():
        """Get all patient history scans"""
        try:
            scans = history_storage.get_all_scans()
            
            # Convert date strings to ISO format for frontend
            for scan in scans:
                if 'date' in scan:
                    scan['date'] = scan.get('date') or scan.get('timestamp')
            
            return jsonify({
                'success': True,
                'scans': scans,
                'count': len(scans)
            })
        except Exception as e:
            print(f"❌ Error getting history: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/history', methods=['POST'])
    def save_history():
        """Save a new scan to history"""
        try:
            data = request.get_json()
            if not data:
                return jsonify({'error': 'No data provided'}), 400
            
            # Save scan
            saved_scan = history_storage.save_scan(data)
            
            return jsonify({
                'success': True,
                'scan': saved_scan
            }), 201
            
        except Exception as e:
            print(f"❌ Error saving history: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/history/<scan_id>', methods=['GET'])
    def get_scan_detail(scan_id):
        """Get a specific scan by ID"""
        try:
            scan = history_storage.get_scan_by_id(scan_id)
            
            if not scan:
                return jsonify({'error': 'Scan not found'}), 404
            
            return jsonify({
                'success': True,
                'scan': scan
            })
            
        except Exception as e:
            print(f"❌ Error getting scan detail: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/history/<scan_id>', methods=['PUT'])
    def update_scan(scan_id):
        """Update a scan (e.g., doctor notes)"""
        try:
            data = request.get_json()
            if not data:
                return jsonify({'error': 'No data provided'}), 400
            
            updated_scan = history_storage.update_scan(scan_id, data)
            
            if not updated_scan:
                return jsonify({'error': 'Scan not found'}), 404
            
            return jsonify({
                'success': True,
                'scan': updated_scan
            })
            
        except Exception as e:
            print(f"❌ Error updating scan: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/history/<scan_id>', methods=['DELETE'])
    def delete_scan(scan_id):
        """Delete a scan"""
        try:
            deleted = history_storage.delete_scan(scan_id)
            
            if not deleted:
                return jsonify({'error': 'Scan not found'}), 404
            
            return jsonify({
                'success': True,
                'message': f'Scan {scan_id} deleted successfully'
            })
            
        except Exception as e:
            print(f"❌ Error deleting scan: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/history/<scan_id>/image/<image_type>', methods=['GET'])
    def get_scan_image(scan_id, image_type):
        """Get an image file for a scan"""
        try:
            image_path = history_storage.get_image_path(scan_id, image_type)
            
            if not image_path or not os.path.exists(image_path):
                # Try to get from scan data (base64 fallback)
                scan = history_storage.get_scan_by_id(scan_id)
                if scan:
                    if image_type == 'original' and scan.get('originalImage'):
                        # Return base64 image as data URL
                        image_data = scan['originalImage']
                        if ',' not in image_data:
                            image_data = f"data:image/png;base64,{image_data}"
                        return jsonify({'image': image_data})
                    elif image_type == 'heatmap' and scan.get('heatmapImage'):
                        image_data = scan['heatmapImage']
                        if ',' not in image_data:
                            image_data = f"data:image/png;base64,{image_data}"
                        return jsonify({'image': image_data})
                
                return jsonify({'error': 'Image not found'}), 404
            
            # Ensure path is absolute
            if not os.path.isabs(image_path):
                image_path = os.path.join(os.getcwd(), image_path)
            
            return send_file(image_path, mimetype='image/png')
            
        except Exception as e:
            print(f"❌ Error getting image: {str(e)}")
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500

