# ==============================================================================
# medical_explanation.py - Medical Explanation and Lobe Analysis Module
# ==============================================================================
import numpy as np
import cv2
from PIL import Image

class MedicalExplanationGenerator:
    """Generate natural language medical explanations in radiologist style"""
    
    def map_anatomical_lobes(self, attention_map, target_size=(512, 512)):
        """
        Map AI attention to anatomical lung lobes (RUL, RML, RLL, LUL, LLL)
        """
        h, w = target_size
        attention_resized = cv2.resize(attention_map, (w, h))
        
        # Define lobe regions (for PA view X-ray)
        # Right lung (left side of image in PA view)
        # Left lung (right side of image in PA view)
        
        lobe_regions = {
            'RUL': {  # Right Upper Lobe
                'x_range': (0, int(w*0.5)),
                'y_range': (0, int(h*0.33)),
                'full_name': 'Right Upper Lobe'
            },
            'RML': {  # Right Middle Lobe
                'x_range': (0, int(w*0.5)),
                'y_range': (int(h*0.33), int(h*0.66)),
                'full_name': 'Right Middle Lobe'
            },
            'RLL': {  # Right Lower Lobe
                'x_range': (0, int(w*0.5)),
                'y_range': (int(h*0.66), h),
                'full_name': 'Right Lower Lobe'
            },
            'LUL': {  # Left Upper Lobe
                'x_range': (int(w*0.5), w),
                'y_range': (0, int(h*0.4)),
                'full_name': 'Left Upper Lobe'
            },
            'LLL': {  # Left Lower Lobe
                'x_range': (int(w*0.5), w),
                'y_range': (int(h*0.4), h),
                'full_name': 'Left Lower Lobe'
            }
        }
        
        lobe_results = {}
        
        for lobe, region in lobe_regions.items():
            x_min, x_max = region['x_range']
            y_min, y_max = region['y_range']
            
            # Extract attention values in this lobe
            lobe_attention = attention_resized[y_min:y_max, x_min:x_max]
            
            if lobe_attention.size == 0:
                continue
            
            # Calculate statistics
            mean_attention = np.mean(lobe_attention)
            max_attention = np.max(lobe_attention)
            affected_pixels = np.sum(lobe_attention > 0.3)
            total_pixels = lobe_attention.size
            affected_percentage = (affected_pixels / total_pixels) * 100
            
            # Determine severity
            if affected_percentage > 20:
                severity = 'high'
            elif affected_percentage > 10:
                severity = 'moderate'
            else:
                severity = 'low'
            
            lobe_results[lobe] = {
                'full_name': region['full_name'],
                'mean_attention': float(mean_attention),
                'max_attention': float(max_attention),
                'affected_percentage': float(affected_percentage),
                'severity': severity
            }
        
        return lobe_results
    
    def analyze_texture_pattern(self, attention_map, image):
        """Determine if consolidation is homogeneous, patchy, or interstitial"""
        # Get high-attention regions
        mask = attention_map > 0.5
        
        if np.sum(mask) == 0:
            return 'patchy'
        
        # Convert image to grayscale
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            gray = img_array
        
        # Get masked region
        masked_region = gray[mask]
        
        if len(masked_region) == 0:
            return 'patchy'
        
        # Homogeneity: low standard deviation = homogeneous
        std = np.std(masked_region)
        if std < 20:
            return 'homogeneous'
        elif std < 40:
            return 'patchy'
        else:
            return 'interstitial'
    
    def detect_air_bronchogram(self, attention_map, image):
        """Detect dark linear structures (air) within bright consolidation"""
        # Get consolidation region
        consolidation = (attention_map > 0.6)
        
        # Convert to grayscale
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            gray = img_array
        
        # Bright region check
        bright_region = gray > 150
        consolidation = consolidation & bright_region
        
        if np.sum(consolidation) == 0:
            return False
        
        # Morphological opening to find tubes
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (1, 5))
        opened = cv2.morphologyEx(gray, cv2.MORPH_OPEN, kernel)
        
        # Air bronchograms = dark tubes in consolidation
        air_bronchogram_mask = (opened < 100) & consolidation
        
        return bool(np.sum(air_bronchogram_mask) > 50)
    
    def detect_pleural_effusion(self, image):
        """Detect blunted costophrenic angles (fluid in pleural space)"""
        # Check bottom corners of lung fields
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            gray = img_array
        
        h, w = gray.shape
        
        # Right costophrenic angle
        right_corner = gray[int(h*0.8):h, int(w*0.3):int(w*0.5)]
        
        # Left costophrenic angle
        left_corner = gray[int(h*0.8):h, int(w*0.5):int(w*0.7)]
        
        # Effusion = abnormally bright (fluid density) in corners
        right_bright = bool(np.mean(right_corner) > 140)
        left_bright = bool(np.mean(left_corner) > 140)
        
        return bool(right_bright or left_bright)
    
    def generate_medical_explanation(self, attention_map, image, lobe_results, ensemble_conf, 
                                     pneumonia_type, texture, air_bronchogram, pleural_effusion, 
                                     affected_percentage):
        """Generate natural language medical explanation in radiologist style"""
        findings = []
        
        # 1. Severity assessment
        if affected_percentage > 30:
            severity = "Extensive"
        elif affected_percentage > 15:
            severity = "Moderate"
        else:
            severity = "Mild"
        
        findings.append(f"{severity} pneumonia identified")
        
        # 2. Affected lobes
        affected_lobes = [lobe for lobe, data in lobe_results.items() if data['severity'] != 'low']
        if affected_lobes:
            lobe_names = [f"{lobe_results[l]['full_name']} ({l})" for l in affected_lobes]
            findings.append(f"Focal opacity identified in {', '.join(lobe_names)}")
        
        # 3. Texture pattern
        if texture == 'homogeneous':
            findings.append("with homogeneous consolidation")
        elif texture == 'patchy':
            findings.append("with patchy infiltrates")
        elif texture == 'interstitial':
            findings.append("with interstitial pattern")
        
        # 4. Specific features
        if air_bronchogram:
            findings.append("Air bronchograms present")
        
        if pleural_effusion:
            findings.append("Associated pleural effusion noted")
        
        # 5. Pattern-based differential
        if texture == 'interstitial' and not air_bronchogram:
            findings.append("Pattern suggests atypical/viral pneumonia")
        elif texture == 'homogeneous' and air_bronchogram:
            findings.append("Pattern consistent with bacterial pneumonia")
        
        # 6. Volume/area information
        findings.append(f"Affected area: {affected_percentage:.1f}% of lung field")
        
        # 7. Confidence
        findings.append(f"AI confidence: {ensemble_conf:.1f}%")
        
        # 8. Recommendations
        if severity == "Extensive":
            findings.append("Recommend clinical correlation and consideration for ICU admission")
        elif severity == "Moderate":
            findings.append("Recommend clinical correlation and initiation of antibiotic therapy")
        else:
            findings.append("Recommend clinical correlation and close monitoring")
        
        # Combine into report
        explanation = ". ".join(findings) + "."
        
        # Add detailed analysis
        detailed = f"\n\nDetailed Analysis:\n"
        detailed += f"- Pneumonia Type: {pneumonia_type}\n"
        detailed += f"- Texture Pattern: {texture}\n"
        detailed += f"- Air Bronchograms: {'Present' if air_bronchogram else 'Absent'}\n"
        detailed += f"- Pleural Effusion: {'Present' if pleural_effusion else 'Absent'}\n"
        detailed += f"- Lobe Distribution:\n"
        for lobe, data in lobe_results.items():
            if data['severity'] != 'low':
                detailed += f"  • {data['full_name']}: {data['affected_percentage']:.1f}% affected ({data['severity']} severity)\n"
        
        return explanation, detailed

