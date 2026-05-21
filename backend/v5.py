# ==============================================================================
# v5.py - Advanced Pneumonia Detection System (Modular Version)
# ==============================================================================
import io
import base64
# Keep your existing imports (torch, cv2, etc.)
import torch
import torch.nn.functional as F
from transformers import AutoModelForImageClassification, AutoImageProcessor, ViTForImageClassification, ViTImageProcessor
from PIL import Image
import numpy as np
import matplotlib.pyplot as plt
import cv2
import os
from scipy.ndimage import gaussian_filter
from scipy.ndimage import binary_fill_holes
from scipy.spatial import ConvexHull
from scipy.optimize import minimize
try:
    from skimage import measure
except ImportError:
    print("Warning: skimage not available, using scipy alternative")
    from scipy.ndimage import label as measure
try:
    import shap
    SHAP_AVAILABLE = True
except ImportError:
    SHAP_AVAILABLE = False
    print("Warning: SHAP not available. Install with: pip install shap")
import seaborn as sns
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')
from typing import Dict, List, Tuple, Optional
import pandas as pd
from scipy.integrate import odeint
import matplotlib.dates as mdates
from datetime import datetime, timedelta
import json  # For serialization in what-if scenarios
import requests
import re

# Import modular components
from utils import numpy_to_base64, open_file_dialog
from reconstruction_3d import Lung3DReconstructor
from medical_explanation import MedicalExplanationGenerator
from medical_guidelines import MedicalGuidelinesMatcher

class AdvancedPneumoniaDetector:
    def __init__(self):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        print(f"Using device: {self.device}")
        self.models = {}
        self.processors = {}
        self.infection_models = {} # Store infection progression models
        
        # Initialize modular components
        self.lung_3d = Lung3DReconstructor()
        self.medical_explainer = MedicalExplanationGenerator()
        self.guidelines_matcher = MedicalGuidelinesMatcher()
   
    def load_models(self):
        """Load high-accuracy pneumonia detection models with custom classifier"""
        print("\n" + "="*80)
        print("LOADING RESEARCH-GRADE HIGH-ACCURACY MODELS".center(80))
        print("="*80)
        
        # Model 1: High-accuracy binary classification (original, known high perf)
        try:
            print("\n[1/5] Loading Primary Detection Model (ViT Fine-tuned)...")
            self.models['primary'] = ViTForImageClassification.from_pretrained(
                "nickmuchi/vit-finetuned-chest-xray-pneumonia"
            ).to(self.device).eval()
            self.processors['primary'] = ViTImageProcessor.from_pretrained(
                "nickmuchi/vit-finetuned-chest-xray-pneumonia"
            )
            print(" ✓ Primary model loaded successfully!")
        except Exception as e:
            print(f" ✗ Failed: {str(e)[:100]}")
            self.models['primary'] = None
        
        # Model 2: Alternative binary model for ensemble
        try:
            print("\n[2/5] Loading Secondary Detection Model...")
            self.models['secondary'] = ViTForImageClassification.from_pretrained(
                "dima806/chest_xray_pneumonia_detection"
            ).to(self.device).eval()
            self.processors['secondary'] = ViTImageProcessor.from_pretrained(
                "dima806/chest_xray_pneumonia_detection"
            )
            print(" ✓ Secondary model loaded successfully!")
        except Exception as e:
            print(f" ✗ Failed: {str(e)[:100]}")
            self.models['secondary'] = None
        
        # Model 3: CUSTOM TRAINED CLASSIFIER from Google Drive
        try:
            print("\n[3/5] Loading Custom-Trained Pneumonia Type Classifier...")
            
            # Try multiple possible paths for your custom model
            possible_paths = [
                "best_model.pth",  # Current directory
                "backend/best_model.pth",  # Backend folder
                "../best_model.pth",  # Parent directory
                "D:/FinalProject/backend/best_model.pth",  # Absolute path
            ]
            
            custom_model_path = None
            for path in possible_paths:
                if os.path.exists(path):
                    custom_model_path = path
                    print(f"   Found model at: {path}")
                    break
            
            if custom_model_path:
                # Initialize base model structure (adjust num_labels based on your training)
                base_model = ViTForImageClassification.from_pretrained(
                    "google/vit-base-patch16-224-in21k",
                    num_labels=3,  # Adjust: 2 for binary, 3 for (normal/bacterial/viral)
                    ignore_mismatched_sizes=True
                )
                
                # Load your trained weights
                checkpoint = torch.load(custom_model_path, map_location=self.device)
                
                # Handle different save formats
                if 'model_state_dict' in checkpoint:
                    base_model.load_state_dict(checkpoint['model_state_dict'])
                elif 'state_dict' in checkpoint:
                    base_model.load_state_dict(checkpoint['state_dict'])
                else:
                    base_model.load_state_dict(checkpoint)
                
                self.models['classifier'] = base_model.to(self.device).eval()
                self.processors['classifier'] = ViTImageProcessor.from_pretrained(
                    "google/vit-base-patch16-224-in21k"
                )
                print(" ✓ Custom classifier loaded successfully! (YOUR HIGH-ACCURACY MODEL)")
            else:
                raise FileNotFoundError(f"Model not found in any of these locations: {possible_paths}")
                
        except Exception as e:
            print(f" ✗ Custom model failed: {str(e)[:100]}")
            # Fallback to a high-accuracy public model
            try:
                print("   Falling back to high-accuracy public classifier...")
                self.models['classifier'] = ViTForImageClassification.from_pretrained(
                    "lxyuan/vit-xray-pneumonia-classification"  # ~94% accuracy
                ).to(self.device).eval()
                self.processors['classifier'] = ViTImageProcessor.from_pretrained(
                    "lxyuan/vit-xray-pneumonia-classification"
                )
                print(" ✓ Fallback classifier loaded!")
            except Exception as e2:
                print(f" ✗ Fallback failed: {str(e2)[:100]}")
                self.models['classifier'] = None
        
        # Model 4: Additional ensemble model
        try:
            print("\n[4/5] Loading Tertiary Validation Model...")
            self.models['tertiary'] = ViTForImageClassification.from_pretrained(
                "nickmuchi/vit-finetuned-chest-xray-pneumonia"
            ).to(self.device).eval()
            self.processors['tertiary'] = ViTImageProcessor.from_pretrained(
                "nickmuchi/vit-finetuned-chest-xray-pneumonia"
            )
            print(" ✓ Tertiary model loaded successfully!")
        except Exception as e:
            print(f" ✗ Failed: {str(e)[:100]}")
            self.models['tertiary'] = None
        
        # Model 5: Research-grade quaternary model
        try:
            print("\n[5/5] Loading Research-Grade Quaternary Model...")
            self.models['quaternary'] = ViTForImageClassification.from_pretrained(
                "ahyar002/vit-pneumonia-classification"
            ).to(self.device).eval()
            self.processors['quaternary'] = ViTImageProcessor.from_pretrained(
                "ahyar002/vit-pneumonia-classification"
            )
            print(" ✓ Quaternary model loaded successfully!")
        except Exception as e:
            print(f" ✗ Quaternary failed, trying fallback: {str(e)[:100]}")
            try:
                self.models['quaternary'] = ViTForImageClassification.from_pretrained(
                    "lxyuan/vit-xray-pneumonia-classification"
                ).to(self.device).eval()
                self.processors['quaternary'] = ViTImageProcessor.from_pretrained(
                    "lxyuan/vit-xray-pneumonia-classification"
                )
                print(" ✓ Fallback quaternary model loaded!")
            except Exception as e2:
                print(f" ✗ Fallback also failed: {str(e2)[:100]}")
                self.models['quaternary'] = None
        
        loaded = sum(1 for m in self.models.values() if m is not None)
        print(f"\n{'='*80}")
        print(f"Models loaded: {loaded}/5 (With custom high-accuracy classifier)".center(80))
        print(f"{'='*80}\n")
        
        if loaded == 0:
            raise RuntimeError("No models loaded. Check internet connection.")
        
        return loaded

    def create_lung_mask(self, image, target_size=(512, 512)):
        """
        Intelligent lung field segmentation to isolate only lung regions
        Removes artifacts from chest wall, heart, and diaphragm
        """
        img_resized = cv2.resize(np.array(image), target_size)
        if len(img_resized.shape) == 3:
            img_gray = cv2.cvtColor(img_resized, cv2.COLOR_RGB2GRAY)
        else:
            img_gray = img_resized
        
        # 1. Preprocessing - enhance contrast
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(img_gray)
        
        # 2. Otsu's thresholding to separate lungs from background
        blur = cv2.GaussianBlur(enhanced, (5, 5), 0)
        _, binary = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # 3. Morphological operations to clean up
        kernel_open = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        kernel_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (20, 20))
        
        opened = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel_open, iterations=2)
        closed = cv2.morphologyEx(opened, cv2.MORPH_CLOSE, kernel_close, iterations=3)
        
        # 4. Find contours and keep only large regions (lungs)
        contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Create mask with only lung regions
        lung_mask = np.zeros_like(img_gray)
        
        # Filter by area and position (lungs are typically in upper-middle region)
        h, w = img_gray.shape
        valid_contours = []
        
        for cnt in contours:
            area = cv2.contourArea(cnt)
            x, y, cw, ch = cv2.boundingRect(cnt)
            
            # Filters: reasonable size, not too low (excludes diaphragm/abdomen)
            if area > (h * w * 0.02) and y < (h * 0.8):  # Must be in upper 80% of image
                valid_contours.append(cnt)
        
        # Draw only valid lung contours
        cv2.drawContours(lung_mask, valid_contours, -1, 255, -1)
        
        # 5. Refine with convex hull to ensure complete lung fields
        if valid_contours:
            # Combine all contours
            all_points = np.vstack(valid_contours)
            hull = cv2.convexHull(all_points)
            
            # Create refined mask
            refined_mask = np.zeros_like(lung_mask)
            cv2.drawContours(refined_mask, [hull], -1, 255, -1)
            
            # Intersect with original mask to avoid over-expansion
            lung_mask = cv2.bitwise_and(lung_mask, refined_mask)
        
        # 6. Apply additional anatomical constraints
        # Create elliptical mask for typical lung region
        anatomical_mask = np.zeros_like(lung_mask)
        center_x, center_y = w // 2, int(h * 0.45)
        axes_x, axes_y = int(w * 0.4), int(h * 0.35)
        cv2.ellipse(anatomical_mask, (center_x, center_y), (axes_x, axes_y), 0, 0, 360, 255, -1)
        
        # Combine masks
        final_mask = cv2.bitwise_and(lung_mask, anatomical_mask)
        
        # 7. Smooth edges
        final_mask = cv2.GaussianBlur(final_mask, (15, 15), 0)
        
        # Normalize to [0, 1]
        return final_mask.astype(np.float32) / 255.0

# Alternative: If your model is stored directly in Google Drive and you need to download it
   
    def preprocess_image(self, image, target_size=(224, 224)):
        """Advanced preprocessing with CLAHE"""
        img_array = np.array(image)
         
        if len(img_array.shape) == 2:
            gray = img_array
        else:
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
         
        # Apply CLAHE
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(gray)
         
        # Convert to RGB
        enhanced_rgb = cv2.cvtColor(enhanced, cv2.COLOR_GRAY2RGB)
         
        # Additional noise reduction
        enhanced_rgb = cv2.bilateralFilter(enhanced_rgb, 9, 75, 75)
         
        return Image.fromarray(enhanced_rgb)
   
    def get_enhanced_heatmap(self, model, processor, image, target_size=(512, 512), threshold=0.3):
        """Generate enhanced heatmap with better visualization - Lower threshold for clearer spots"""
        # Get raw GradCAM++ output
        cam = self.get_gradcam_plusplus(model, processor, image, target_size)
         
        # Apply lower thresholding to capture all potential spots
        binary_mask = (cam > threshold).astype(np.uint8) * 255
         
        # Find contours of affected areas
        contours, _ = cv2.findContours(binary_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
         
        # Create a colored heatmap with higher contrast
        heatmap = cv2.applyColorMap((cam * 255).astype(np.uint8), cv2.COLORMAP_HOT)  # Changed to HOT for clearer red highlights on pneumonia
         
        # Convert original image to RGB if grayscale
        if len(image.shape) == 2:
            image = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
         
        # Overlay heatmap on original image with higher alpha for clarity
        overlay = cv2.addWeighted(image, 0.5, heatmap, 0.5, 0)  # Increased overlay strength
         
        # Draw thicker contours for better visibility of all spots
        cv2.drawContours(overlay, contours, -1, (0, 0, 255), 2)  # Red, thicker lines
         
        return overlay, cam
         
    def get_gradcam_plusplus(self, model, processor, image, target_size=(512, 512)):
        """
        Enhanced GradCAM++ with lung field isolation
        """
        # Get lung mask first
        lung_mask = self.create_lung_mask(image, target_size)
        
        # Standard GradCAM++ computation
        inputs = processor(images=image, return_tensors="pt").to(self.device)
        inputs['pixel_values'].requires_grad = True
        
        outputs = model(**inputs)
        logits = outputs.logits
        
        # Get pneumonia class
        if logits.shape[1] == 2:
            target_class = 1
        else:
            target_class = logits[0, 1:].argmax().item() + 1
        
        score = logits[0, target_class]
        
        model.zero_grad()
        score.backward(retain_graph=True)
        
        gradients = inputs['pixel_values'].grad.data
        activations = inputs['pixel_values'].data
        
        # GradCAM++ computation
        alpha_numer = gradients.pow(2)
        alpha_denom = 2 * gradients.pow(2) + \
                    (activations * gradients.pow(3)).sum(dim=(2, 3), keepdim=True)
        alpha_denom = torch.where(alpha_denom != 0.0, alpha_denom, torch.ones_like(alpha_denom))
        alphas = alpha_numer / (alpha_denom + 1e-8)
        
        weights = (alphas * F.relu(gradients)).sum(dim=(2, 3), keepdim=True)
        cam = (weights * activations).sum(dim=1, keepdim=True)
        cam = F.relu(cam)
        
        cam = cam.squeeze()
        if cam.max() > cam.min():
            cam = (cam - cam.min()) / (cam.max() - cam.min() + 1e-8)
        
        # Resize to target size
        cam = F.interpolate(
            cam.unsqueeze(0).unsqueeze(0),
            size=target_size,
            mode='bicubic',
            align_corners=False
        )[0, 0]
        
        cam_np = cam.detach().cpu().numpy()
        
        # *** KEY CHANGE: Apply lung mask to isolate only lung regions ***
        cam_isolated = cam_np * lung_mask
        
        # Re-normalize after masking
        if cam_isolated.max() > 0:
            cam_isolated = (cam_isolated - cam_isolated.min()) / (cam_isolated.max() - cam_isolated.min() + 1e-8)
        
        return cam_isolated

   
    def get_attention_map(self, model, processor, image, target_size=(512, 512)):
        """Generate accurate attention heatmap focused on pneumonia - Now uses enhanced GradCAM++"""
        return self.get_gradcam_plusplus(model, processor, image, target_size)
   
    def enhance_pneumonia_regions(self, attention_map, original_image):
        lung_mask = self.create_lung_mask(original_image, (512, 512))
        
        img_resized = original_image.resize((512, 512))
        img_array = np.array(img_resized)
        img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY) if len(img_array.shape) == 3 else img_array
        
        # Enhance contrast within lung regions only
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        enhanced_gray = clahe.apply(img_gray)
        
        # Texture analysis
        laplacian = cv2.Laplacian(enhanced_gray, cv2.CV_64F)
        texture = np.abs(laplacian)
        texture = (texture - texture.min()) / (texture.max() - texture.min() + 1e-8)
        
        # Edge detection
        sobelx = cv2.Sobel(enhanced_gray, cv2.CV_64F, 1, 0, ksize=3)
        sobely = cv2.Sobel(enhanced_gray, cv2.CV_64F, 0, 1, ksize=3)
        edges = np.sqrt(sobelx**2 + sobely**2)
        edges = (edges - edges.min()) / (edges.max() - edges.min() + 1e-8)
        
        # Combine features
        enhanced = (
            attention_map * 0.75 +      # Primary weight on AI attention
            texture * 0.15 +             # Texture patterns
            edges * 0.10                 # Edge information
        )
        
        # *** KEY CHANGE: Apply lung mask ***
        enhanced = enhanced * lung_mask
        
        # Normalize
        if enhanced.max() > enhanced.min():
            enhanced = (enhanced - enhanced.min()) / (enhanced.max() - enhanced.min() + 1e-8)
        
        # Gamma correction to enhance pneumonia spots
        enhanced = np.power(enhanced, 0.7)
        
        # Bilateral filtering
        enhanced_uint8 = (enhanced * 255).astype(np.uint8)
        enhanced_filtered = cv2.bilateralFilter(enhanced_uint8, 9, 75, 75)
        enhanced_final = enhanced_filtered.astype(np.float32) / 255.0
        
        return enhanced_final

   
    def get_gradcam(self, model, processor, image, target_size=(512, 512)):
        """GradCAM for models without attention"""
        inputs = processor(images=image, return_tensors="pt").to(self.device)
        inputs['pixel_values'].requires_grad = True
         
        outputs = model(**inputs)
        pred_class = outputs.logits.argmax(dim=-1)
         
        model.zero_grad()
        outputs.logits[0, pred_class].backward()
         
        gradients = inputs['pixel_values'].grad.data
        weights = gradients.mean(dim=(2, 3), keepdim=True)
        cam = (weights * inputs['pixel_values']).sum(dim=1).squeeze(0)
        cam = F.relu(cam)
         
        cam = F.interpolate(
            cam.unsqueeze(0).unsqueeze(0),
            size=target_size,
            mode='bilinear',
            align_corners=False
        )[0, 0]
         
        return cam.detach().cpu().numpy()
   
    def create_advanced_heatmap(self, image, attention_map, alpha=0.75):
        img_resized = cv2.resize(np.array(image), (attention_map.shape[1], attention_map.shape[0]))
        if len(img_resized.shape) == 2:
            img_resized = cv2.cvtColor(img_resized, cv2.COLOR_GRAY2RGB)
        
        # Get lung mask
        lung_mask = self.create_lung_mask(image, (attention_map.shape[0], attention_map.shape[1]))
        
        # Normalize attention
        attention_norm = (attention_map - attention_map.min()) / (attention_map.max() - attention_map.min() + 1e-8)
        
        # Apply lung mask
        attention_norm = attention_norm * lung_mask
        
        # Enhance pneumonia spots with gamma correction
        attention_norm = np.power(attention_norm, 0.5)  # Lower = more sensitive
        
        # Set threshold to remove very low values
        threshold = 0.15  # Lower threshold for better spot detection
        attention_norm[attention_norm < threshold] = 0
        
        # Re-normalize after thresholding
        if attention_norm.max() > 0:
            attention_norm = (attention_norm - attention_norm.min()) / (attention_norm.max() - attention_norm.min() + 1e-8)
        
        # Create heatmap using JET colormap (best for medical visualization)
        heatmap = cv2.applyColorMap((attention_norm * 255).astype(np.uint8), cv2.COLORMAP_JET)
        heatmap = cv2.cvtColor(heatmap, cv2.COLOR_BGR2RGB)
        
        # Adaptive blending - stronger overlay on detected regions
        mask_3ch = np.stack([attention_norm > 0] * 3, axis=-1).astype(np.float32)
        adaptive_alpha = alpha * (0.3 + 0.7 * attention_norm)  # Variable opacity
        adaptive_alpha = np.clip(adaptive_alpha, 0, 0.85)
        adaptive_alpha = np.stack([adaptive_alpha] * 3, axis=-1)
        
        # Blend only where there's detected pneumonia
        overlay = img_resized.copy()
        overlay = (overlay * (1 - adaptive_alpha) + heatmap * adaptive_alpha).astype(np.uint8)
        
        # Optional: Draw lung boundaries for reference
        lung_contours, _ = cv2.findContours(
            (lung_mask * 255).astype(np.uint8), 
            cv2.RETR_EXTERNAL, 
            cv2.CHAIN_APPROX_SIMPLE
        )
        cv2.drawContours(overlay, lung_contours, -1, (255, 255, 255), 1, cv2.LINE_AA)
        
        # Slight contrast boost for clarity
        overlay = cv2.convertScaleAbs(overlay, alpha=1.05, beta=3)
        
        return overlay, heatmap
   
    def get_infected_regions(self, attention_map, threshold=0.2):
        """
        Advanced multi-threshold segmentation for comprehensive spot detection
        Uses adaptive and percentile-based thresholds to capture ALL spots
        """
        normalized = (attention_map - attention_map.min()) / (attention_map.max() - attention_map.min() + 1e-8)
        
        # Apply adaptive thresholding for better segmentation
        attention_uint8 = (normalized * 255).astype(np.uint8)
        
        # Multi-method threshold detection for robustness
        # Method 1: Otsu's automatic threshold
        _, otsu_thresh = cv2.threshold(attention_uint8, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Method 2: Percentile-based thresholds (more sensitive to subtle spots)
        p90 = np.percentile(normalized, 90)  # Top 10% - critical
        p75 = np.percentile(normalized, 75)   # Top 25% - high risk
        p60 = np.percentile(normalized, 60)   # Top 40% - moderate
        
        # Use adaptive thresholds: combine Otsu with percentiles
        critical_thresh = max(0.65, p90)  # Ensure we catch high-confidence spots
        high_thresh = max(0.45, p75)      # Lowered for more comprehensive detection
        moderate_thresh = max(0.25, p60)  # Even lower to catch subtle spots
        
        # Multi-threshold segmentation with research-grade sensitivity
        critical = (normalized > critical_thresh).astype(np.uint8) * 255  # Very high confidence
        high = ((normalized > high_thresh) & (normalized <= critical_thresh)).astype(np.uint8) * 255  # High confidence
        moderate = ((normalized > moderate_thresh) & (normalized <= high_thresh)).astype(np.uint8) * 255  # Moderate confidence
         
        # Apply morphological operations to clean up regions
        kernel_large = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
        kernel_medium = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
        kernel_small = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
         
        # Critical regions - aggressive cleaning
        critical = cv2.morphologyEx(critical, cv2.MORPH_CLOSE, kernel_large)
        critical = cv2.morphologyEx(critical, cv2.MORPH_OPEN, kernel_medium)
         
        # High risk - moderate cleaning
        high = cv2.morphologyEx(high, cv2.MORPH_CLOSE, kernel_medium)
        high = cv2.morphologyEx(high, cv2.MORPH_OPEN, kernel_small)
         
        # Moderate risk - light cleaning
        moderate = cv2.morphologyEx(moderate, cv2.MORPH_CLOSE, kernel_small)
         
        # Find contours
        contours_crit, _ = cv2.findContours(critical, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        contours_high, _ = cv2.findContours(high, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        contours_mod, _ = cv2.findContours(moderate, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
         
        # Filter contours by area - Research-grade: detect even small spots
        # Lowered thresholds to capture all pneumonia spots including small ones
        min_area_crit = 80   # Reduced to catch small critical spots
        min_area_high = 50   # Reduced for comprehensive detection
        min_area_mod = 25    # Very low to catch subtle spots
         
        contours_crit = [c for c in contours_crit if cv2.contourArea(c) > min_area_crit]
        contours_high = [c for c in contours_high if cv2.contourArea(c) > min_area_high]
        contours_mod = [c for c in contours_mod if cv2.contourArea(c) > min_area_mod]
         
        # Calculate percentages
        total_pixels = normalized.shape[0] * normalized.shape[1]
        crit_pct = (np.sum(critical > 0) / total_pixels) * 100
        high_pct = (np.sum(high > 0) / total_pixels) * 100
        mod_pct = (np.sum(moderate > 0) / total_pixels) * 100
        total_pct = crit_pct + high_pct + mod_pct
         
        return {
            'high': (critical, contours_crit, crit_pct),
            'medium': (high, contours_high, high_pct),
            'low': (moderate, contours_mod, mod_pct),
            'total': total_pct
        }
   
    # NEW METHOD: Simulate Infection Progression using ODE
    def simulate_infection_progression(self, initial_infection_pct, days=7, growth_rate=0.15, peak_day=3):
        """Simulate infection spread using logistic growth ODE for what-if scenarios"""
        def logistic_growth(y, t, r, K, t_peak):
            # Simple SIR-inspired model, but logistic for area coverage
            dy_dt = r * y * (1 - y / K) * np.exp(-((t - t_peak)**2 / 2))  # Gaussian peak around t_peak
            return dy_dt
        
        t = np.linspace(0, days, days * 24)  # Hourly resolution for smoothness
        K = 80.0  # Max lung coverage %
        sol = odeint(logistic_growth, initial_infection_pct, t, args=(growth_rate, K, peak_day))
        
        # Daily averages
        daily = np.mean(sol.reshape(days, 24), axis=1)
        
        # Find peak (return actual day number, not index)
        peak_idx = np.argmax(daily)
        peak_pct = daily[peak_idx]
        
        # Create days array: [0, 1, 2, ..., days]
        days_array = list(range(days + 1))
        # Create percentages array: [initial, day1, day2, ..., dayN]
        percentages_array = [initial_infection_pct] + list(daily)
        
        return {
            'days': days_array,
            'percentages': percentages_array,
            'peak_day': peak_idx + 1,  # Return actual day number (1-indexed for display)
            'peak_percentage': float(peak_pct)
        }
   
    # NEW METHOD: Generate What-If Scenario Visualizations
    def generate_what_if_visualization(self, original_attention, image, days_ahead=5, growth_factor=1.5):
        """Generate simulated future heatmap for untreated scenario - Simple diffusion + growth"""
        try:
            # Ensure attention map is numpy array and properly sized
            if not isinstance(original_attention, np.ndarray):
                original_attention = np.array(original_attention)
            
            # Resize attention to 512x512 if needed
            if original_attention.shape != (512, 512):
                original_attention = cv2.resize(original_attention, (512, 512))
            
            # Simulate spread: Morphological dilation + intensity boost
            kernel_size = max(5, 15 + days_ahead * 2)
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kernel_size, kernel_size))
            dilated = cv2.dilate((original_attention * 255).astype(np.uint8), kernel, iterations=max(1, days_ahead))
            simulated = dilated.astype(np.float32) / 255.0
            
            # Boost intensity based on growth
            simulated = np.clip(simulated * (1 + growth_factor * (days_ahead / 5.0)), 0, 1)
            
            # Normalize
            if simulated.max() > simulated.min():
                simulated = (simulated - simulated.min()) / (simulated.max() - simulated.min() + 1e-8)
            
            # Create base from original X-ray image (ensure it's a PIL Image)
            if not isinstance(image, Image.Image):
                if isinstance(image, np.ndarray):
                    image = Image.fromarray(image)
                else:
                    raise ValueError(f"Image must be PIL Image or numpy array, got {type(image)}")
            
            img_base = np.array(image.resize((512, 512)))
            if len(img_base.shape) == 2:
                img_base = cv2.cvtColor(img_base, cv2.COLOR_GRAY2BGR)
            elif len(img_base.shape) == 3 and img_base.shape[2] == 3:
                img_base = cv2.cvtColor(img_base, cv2.COLOR_RGB2BGR)  # PIL RGB -> cv2 BGR
            else:
                # Handle RGBA or other formats
                img_base = cv2.cvtColor(img_base[:, :, :3], cv2.COLOR_RGB2BGR)

            # Ensure simulated matches image size
            if simulated.shape != (512, 512):
                simulated = cv2.resize(simulated, (512, 512))

            # Generate heatmap (BGR)
            heatmap_sim = cv2.applyColorMap((simulated * 255).astype(np.uint8), cv2.COLORMAP_HOT)

            # Ensure exact shape match
            if img_base.shape[:2] != heatmap_sim.shape[:2]:
                img_base = cv2.resize(img_base, (heatmap_sim.shape[1], heatmap_sim.shape[0]))

            # Weighted overlay (both BGR)
            overlay_sim = cv2.addWeighted(img_base, 0.4, heatmap_sim, 0.6, 0)

            # Convert to RGB for base64
            overlay_sim_rgb = cv2.cvtColor(overlay_sim, cv2.COLOR_BGR2RGB)

            return numpy_to_base64(overlay_sim_rgb), simulated
        except Exception as e:
            print(f"Error generating what-if visualization: {e}")
            import traceback
            traceback.print_exc()
            # Return a fallback - original image with simple overlay
            try:
                img_array = np.array(image.resize((512, 512)))
                if len(img_array.shape) == 2:
                    img_array = cv2.cvtColor(img_array, cv2.COLOR_GRAY2RGB)
                return numpy_to_base64(img_array), original_attention
            except:
                return None, None
   
    def generate_what_if_scenarios(self, original_attention, total_affected, image):
        """Generate what-if scenarios like 'untreated for 5 days'"""
        scenarios = []
         
        # Scenario 1: Untreated for 5 days
        overlay_5d, sim_map_5d = self.generate_what_if_visualization(original_attention, image, days_ahead=5)
        sim_5d = self.simulate_infection_progression(total_affected, days=5, growth_rate=0.2)  # Higher growth for untreated
        scenarios.append({
            'name': 'If untreated for 5 days',
            'description': 'Simulated infection progression without treatment',
            'peak_day': sim_5d['peak_day'],
            'peak_percentage': sim_5d['peak_percentage'],
            'plot_data': {
                'days': sim_5d['days'],
                'percentages': sim_5d['percentages']
            },
            'visualization': overlay_5d
        })
         
        # Scenario 2: With early treatment (reduced growth)
        overlay_treat, sim_map_treat = self.generate_what_if_visualization(original_attention, image, days_ahead=5, growth_factor=0.5)
        sim_treat = self.simulate_infection_progression(total_affected, days=5, growth_rate=0.05)  # Low growth
        scenarios.append({
            'name': 'With early treatment for 5 days',
            'description': 'Simulated progression with antibiotic intervention',
            'peak_day': sim_treat['peak_day'],
            'peak_percentage': sim_treat['peak_percentage'],
            'plot_data': {
                'days': sim_treat['days'],
                'percentages': sim_treat['percentages']
            },
            'visualization': overlay_treat
        })
         
        return scenarios
   
    def ensemble_prediction(self, image):
        """
        Enhanced ensemble prediction with proper handling of 2-class and 3-class models
        """
        predictions = {}
        model_weights = {
            'primary': 1.2,      # High weight - known good performance
            'secondary': 1.0,
            'tertiary': 1.2,     # High weight - same as primary
            'quaternary': 1.1,
            'classifier': 1.3    # Highest weight for your custom trained model
        }
        
        # Get predictions from all loaded models
        for name, model in self.models.items():
            if model is None:
                continue
                
            try:
                processor = self.processors[name]
                inputs = processor(images=image, return_tensors="pt").to(self.device)
                
                with torch.no_grad():
                    outputs = model(**inputs)
                    logits = outputs.logits
                    probs = F.softmax(logits, dim=-1)[0]
                    
                    # Determine number of classes this model predicts
                    num_classes = probs.shape[0]
                    
                    predictions[name] = {
                        'probs': probs.cpu().numpy(),
                        'num_classes': num_classes,
                        'confidence': float(probs.max())
                    }
                    
                    print(f"\n{name.upper()} Model ({num_classes} classes):")
                    print(f"  Raw probabilities: {probs.cpu().numpy()}")
                    
            except Exception as e:
                print(f"Error in {name} model: {str(e)}")
                continue
        
        if not predictions:
            raise RuntimeError("No model predictions available")
        
        # ===== ENSEMBLE VOTING =====
        # Separate binary (2-class) and multi-class (3-class) models
        binary_models = {k: v for k, v in predictions.items() if v['num_classes'] == 2}
        multiclass_models = {k: v for k, v in predictions.items() if v['num_classes'] == 3}
        
        # Calculate weighted ensemble for pneumonia detection
        weighted_pneumonia_score = 0
        total_weight = 0
        
        for name, pred in predictions.items():
            weight = model_weights.get(name, 1.0)
            probs = pred['probs']
            
            if pred['num_classes'] == 2:
                # Binary: [normal, pneumonia]
                pneumonia_prob = probs[1]
            else:
                # Multi-class: [normal, bacterial, viral] or similar
                # Pneumonia = bacterial + viral
                pneumonia_prob = probs[1] + probs[2] if len(probs) > 2 else probs[1]
            
            weighted_pneumonia_score += pneumonia_prob * weight
            total_weight += weight
        
        ensemble_confidence = (weighted_pneumonia_score / total_weight) * 100
        
        # ===== DETERMINE PNEUMONIA TYPE =====
        pneumonia_type = None
        type_confidence = 0
        
        # Use multi-class models if available for type determination
        if multiclass_models and ensemble_confidence > 50:
            # Average the multi-class predictions
            type_scores = {'BACTERIAL': 0, 'VIRAL': 0}
            type_weight_sum = 0
            
            for name, pred in multiclass_models.items():
                weight = model_weights.get(name, 1.0)
                probs = pred['probs']
                
                if len(probs) >= 3:
                    # Assuming format: [normal, bacterial, viral]
                    type_scores['BACTERIAL'] += probs[1] * weight
                    type_scores['VIRAL'] += probs[2] * weight
                    type_weight_sum += weight
            
            if type_weight_sum > 0:
                type_scores['BACTERIAL'] /= type_weight_sum
                type_scores['VIRAL'] /= type_weight_sum
                
                # Determine type based on higher score
                if type_scores['BACTERIAL'] > type_scores['VIRAL']:
                    pneumonia_type = 'BACTERIAL'
                    type_confidence = type_scores['BACTERIAL'] * 100
                else:
                    pneumonia_type = 'VIRAL'
                    type_confidence = type_scores['VIRAL'] * 100
                
                print(f"\nType Classification:")
                print(f"  Bacterial: {type_scores['BACTERIAL']*100:.1f}%")
                print(f"  Viral: {type_scores['VIRAL']*100:.1f}%")
        
        # If no multi-class models or low confidence, use heuristics
        if pneumonia_type is None and ensemble_confidence > 50:
            # Default classification based on confidence level
            if ensemble_confidence > 85:
                pneumonia_type = 'BACTERIAL'  # High confidence often indicates bacterial
                type_confidence = ensemble_confidence * 0.7
            else:
                pneumonia_type = 'VIRAL'  # Lower confidence might indicate viral
                type_confidence = ensemble_confidence * 0.6
        
        # ===== FORMAT RESULTS =====
        results = {}
        for name, pred in predictions.items():
            probs = pred['probs']
            num_classes = pred['num_classes']
            
            if num_classes == 2:
                # Binary classification
                pneumonia_confidence = float(probs[1] * 100)
                results[name] = {
                    'confidence': pneumonia_confidence,
                    'pneumonia_conf': pneumonia_confidence,  # For backward compatibility
                    'prediction': 'PNEUMONIA' if probs[1] > 0.5 else 'NORMAL',
                    'type': pneumonia_type if probs[1] > 0.5 else None
                }
            else:
                # Multi-class classification
                max_idx = int(probs.argmax())
                
                if max_idx == 0:
                    results[name] = {
                        'confidence': float(probs[0] * 100),
                        'pneumonia_conf': 0.0,  # Normal = 0% pneumonia
                        'prediction': 'NORMAL',
                        'type': None
                    }
                else:
                    # Pneumonia detected (bacterial or viral)
                    class_names = ['NORMAL', 'BACTERIAL', 'VIRAL']
                    detected_type = class_names[max_idx] if max_idx < len(class_names) else 'BACTERIAL'
                    pneumonia_confidence = float(probs[max_idx] * 100)
                    
                    results[name] = {
                        'confidence': pneumonia_confidence,
                        'pneumonia_conf': pneumonia_confidence,  # For backward compatibility
                        'prediction': 'PNEUMONIA',
                        'type': detected_type
                    }
        
        # Print ensemble summary
        print(f"\n{'='*60}")
        print(f"ENSEMBLE RESULT:")
        print(f"  Pneumonia Confidence: {ensemble_confidence:.1f}%")
        print(f"  Prediction: {'PNEUMONIA' if ensemble_confidence > 50 else 'NORMAL'}")
        if pneumonia_type:
            print(f"  Type: {pneumonia_type} (confidence: {type_confidence:.1f}%)")
        print(f"{'='*60}\n")
        
        return results, ensemble_confidence, pneumonia_type
   
    def predict_complications(self, ensemble_conf, regions, pneumonia_type):
        """Predict complications and clinical outcomes"""
        affected_area = regions['total']
        critical_area = regions['high'][2]
         
        # ARDS Risk Score (0-100)
        ards_risk = min(100, (
            0.4 * ensemble_conf +
            0.4 * affected_area +
            0.2 * critical_area
        ))
         
        # Sepsis Probability
        sepsis_risk = min(100, (
            0.35 * ensemble_conf +
            0.35 * affected_area +
            0.3 * critical_area
        ))
         
        # ICU Admission Likelihood
        icu_score = min(100, (
            0.3 * ensemble_conf +
            0.4 * affected_area +
            0.3 * critical_area
        ))
         
        # Mechanical Ventilation Need
        ventilation_need = min(100, (
            0.25 * ensemble_conf +
            0.45 * affected_area +
            0.3 * critical_area
        ))
         
        # Mortality Risk Stratification
        mortality_score = (
            0.3 * ensemble_conf +
            0.4 * affected_area +
            0.3 * critical_area
        )
         
        if mortality_score < 30:
            mortality_risk = "LOW"
        elif mortality_score < 60:
            mortality_risk = "MEDIUM"
        else:
            mortality_risk = "HIGH"
         
        # Hospital Length of Stay (days)
        base_los = 5
        los_modifier = 1 + (affected_area / 100) + (critical_area / 50)
        estimated_los = int(base_los * los_modifier)
         
        return {
            'ards_risk': ards_risk,
            'sepsis_risk': sepsis_risk,
            'icu_admission': icu_score,
            'ventilation_need': ventilation_need,
            'mortality_risk': mortality_risk,
            'mortality_score': mortality_score,
            'estimated_los': estimated_los
        }
   
    # NEW: Generate Infection Prediction
    def generate_infection_prediction(self, total_affected):
        """Generate current infection prediction and plot data"""
        if total_affected <= 0:
            return {'peak_day': 0, 'peak_percentage': 0, 'current_infection': 0, 'plot_data': {'days': [0], 'percentages': [0]}}
        # Simulate baseline progression
        sim = self.simulate_infection_progression(total_affected, days=7)
        plot_data = {
            'days': sim['days'],
            'percentages': sim['percentages']
        }
        return {
            'peak_day': sim['peak_day'],
            'peak_percentage': sim['peak_percentage'],
            'current_infection': total_affected,
            'plot_data': plot_data
        }
    
    # ==============================================================================
    # 3D LUNG VOLUME RECONSTRUCTION FROM 2D X-RAYS
    # ==============================================================================
    
    def estimate_depth_from_intensity(self, image, attention_map, target_size=(256, 256)):
        """
        Step 1 & 2: Apply Beer-Lambert Law to estimate depth from X-ray intensity
        I = I₀ × e^(-μ×d)  =>  d = -ln(I/I₀) / μ
        
        Returns depth map in cm
        """
        # Resize to target size for 3D processing
        img_array = np.array(image.resize(target_size))
        if len(img_array.shape) == 3:
            img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            img_gray = img_array
        
        # Normalize intensity to [0, 1] (I/I₀)
        img_normalized = img_gray.astype(np.float32) / 255.0
        
        # Avoid log(0) by adding small epsilon
        img_normalized = np.clip(img_normalized, 0.01, 1.0)
        
        # Resize attention map to match
        attention_resized = cv2.resize(attention_map, target_size)
        attention_normalized = (attention_resized - attention_resized.min()) / (attention_resized.max() - attention_resized.min() + 1e-8)
        
        # Segment tissue types based on intensity and attention
        # Brighter = less dense OR less depth
        # Darker = more dense OR more depth
        
        # Attenuation coefficients (cm⁻¹) for different tissue types
        MU_AIR = 0.001      # Air (very low attenuation)
        MU_LUNG = 0.02      # Normal lung tissue
        MU_CONSOLIDATION = 0.05  # Pneumonia consolidation (fluid-filled, denser)
        MU_BONE = 0.15      # Bone (highest)
        
        # Classify each pixel based on intensity and attention
        depth_map = np.zeros_like(img_normalized, dtype=np.float32)
        
        # High attention + high intensity = consolidation (pneumonia)
        consolidation_mask = (attention_normalized > 0.3) & (img_normalized > 0.4)
        # High intensity but low attention = normal lung or air
        normal_mask = (attention_normalized < 0.2) & (img_normalized > 0.3)
        # Very high intensity = bone/chest wall
        bone_mask = img_normalized > 0.85
        
        # Estimate depth using Beer-Lambert Law: d = -ln(I/I₀) / μ
        # For consolidation (pneumonia): use higher μ
        depth_map[consolidation_mask] = -np.log(img_normalized[consolidation_mask] + 0.01) / MU_CONSOLIDATION
        # For normal lung: use medium μ
        depth_map[normal_mask] = -np.log(img_normalized[normal_mask] + 0.01) / MU_LUNG
        # For bone: use high μ
        depth_map[bone_mask] = -np.log(img_normalized[bone_mask] + 0.01) / MU_BONE
        # For air/background: use low μ
        air_mask = ~(consolidation_mask | normal_mask | bone_mask)
        depth_map[air_mask] = -np.log(img_normalized[air_mask] + 0.01) / MU_AIR
        
        # Clamp depth to reasonable range (0.5cm to 30cm for chest)
        depth_map = np.clip(depth_map, 0.5, 30.0)
        
        # Apply smoothing to reduce noise
        depth_map = gaussian_filter(depth_map, sigma=1.5)
        
        return depth_map, consolidation_mask
    
    def create_3d_point_cloud(self, image, attention_map, depth_map, consolidation_mask, target_size=(256, 256)):
        """
        Step 4: Build 3D point cloud from 2D X-ray + depth map
        Each pixel (x, y) becomes point (x, y, z) where z = estimated depth
        """
        h, w = depth_map.shape
        
        # Create coordinate grids
        x_coords = np.linspace(0, w-1, w)
        y_coords = np.linspace(0, h-1, h)
        X, Y = np.meshgrid(x_coords, y_coords)
        
        # Scale coordinates to realistic dimensions (assuming X-ray is ~40cm wide)
        # Convert pixels to cm
        pixel_to_cm = 40.0 / w  # Assume X-ray width is 40cm
        X_cm = X * pixel_to_cm
        Y_cm = Y * pixel_to_cm
        Z_cm = depth_map  # Already in cm
        
        # Create point cloud: only include lung regions (exclude background)
        # Use consolidation mask and surrounding lung tissue
        lung_mask = (consolidation_mask) | (depth_map > 1.0) & (depth_map < 25.0)
        
        points = np.stack([
            X_cm[lung_mask].flatten(),
            Y_cm[lung_mask].flatten(),
            Z_cm[lung_mask].flatten()
        ], axis=1)
        
        # Get colors for visualization (red for consolidation, blue for normal)
        img_resized = np.array(image.resize(target_size))
        if len(img_resized.shape) == 3:
            colors = img_resized[lung_mask]
        else:
            colors = np.stack([img_resized[lung_mask]] * 3, axis=-1)
        
        # Normalize colors
        colors = colors.astype(np.float32) / 255.0
        
        # Mark consolidation points with red tint
        consolidation_points = consolidation_mask[lung_mask]
        colors[consolidation_points, 0] = 1.0  # Red
        colors[consolidation_points, 1] = 0.3
        colors[consolidation_points, 2] = 0.3
        
        return points, colors, lung_mask
    
    def calculate_volume_marching_cubes(self, depth_map, consolidation_mask, pixel_to_cm=0.15625):
        """
        Step 5: Calculate volume using Marching Cubes algorithm
        pixel_to_cm: conversion factor (default assumes 256px = 40cm)
        """
        # Create 3D volume from depth map
        h, w = depth_map.shape
        
        # Determine grid dimensions
        max_depth = int(np.ceil(depth_map.max()))
        depth_resolution = max(1, max_depth // 20)  # Adaptive resolution
        
        # Create 3D volume grid
        volume = np.zeros((h, w, max_depth // depth_resolution + 1), dtype=np.float32)
        
        # Fill volume: for each (x, y), mark voxels from 0 to depth_map[x, y]
        for i in range(h):
            for j in range(w):
                depth_val = int(depth_map[i, j] / depth_resolution)
                depth_val = min(depth_val, volume.shape[2] - 1)
                if consolidation_mask[i, j]:
                    # Mark consolidation region
                    volume[i, j, :depth_val+1] = 1.0
                elif depth_map[i, j] > 1.0:  # Lung tissue
                    volume[i, j, :depth_val+1] = 0.5
        
            # Use marching cubes to create mesh
        try:
            # Extract only consolidation regions for volume calculation
            consolidation_volume = (volume > 0.8).astype(np.uint8)
            
            if np.sum(consolidation_volume) == 0:
                return 0.0, None
            
            # Apply marching cubes (skimage.measure.marching_cubes)
            if hasattr(measure, 'marching_cubes'):
                verts, faces, normals, values = measure.marching_cubes(
                    consolidation_volume, level=0.5, spacing=(pixel_to_cm, pixel_to_cm, depth_resolution)
                )
            else:
                # Fallback if skimage not available
                raise ImportError("skimage.measure.marching_cubes not available")
            
            # Calculate volume using divergence theorem (sum of signed volumes)
            volume_ml = 0.0
            for face in faces:
                v0, v1, v2 = verts[face]
                # Signed volume of tetrahedron
                vol = np.abs(np.dot(v0, np.cross(v1, v2))) / 6.0
                volume_ml += vol
            
            # Convert cm³ to mL (1 cm³ = 1 mL)
            volume_ml = volume_ml
            
            return volume_ml, (verts, faces)
        except Exception as e:
            print(f"Marching cubes error: {e}")
            # Fallback: approximate volume using depth map
            pixel_area_cm2 = pixel_to_cm ** 2
            total_volume = np.sum(depth_map[consolidation_mask]) * pixel_area_cm2
            return total_volume, None
    
    def visualize_3d_lung(self, points, colors, mesh_data, output_size=(800, 600)):
        """
        Generate 3D visualization of lung model
        Returns base64 encoded image
        """
        fig = plt.figure(figsize=(output_size[0]/100, output_size[1]/100), dpi=100)
        ax = fig.add_subplot(111, projection='3d')
        
        # Plot point cloud (subsample for performance)
        if len(points) > 10000:
            indices = np.random.choice(len(points), 10000, replace=False)
            plot_points = points[indices]
            plot_colors = colors[indices]
        else:
            plot_points = points
            plot_colors = colors
        
        # Scatter plot with colors
        ax.scatter(plot_points[:, 0], plot_points[:, 1], plot_points[:, 2],
                  c=plot_colors, s=1, alpha=0.6, depthshade=True)
        
        # Plot mesh if available
        if mesh_data and Poly3DCollection is not None:
            verts, faces = mesh_data
            # Create mesh collection
            mesh = Poly3DCollection(verts[faces], alpha=0.3, facecolor='red', edgecolor='darkred')
            ax.add_collection3d(mesh)
        
        # Set labels and limits
        ax.set_xlabel('Width (cm)', fontsize=10)
        ax.set_ylabel('Height (cm)', fontsize=10)
        ax.set_zlabel('Depth (cm)', fontsize=10)
        ax.set_title('3D Lung Volume Reconstruction', fontsize=12, fontweight='bold')
        
        # Set equal aspect ratio
        max_range = np.array([plot_points[:, 0].max() - plot_points[:, 0].min(),
                              plot_points[:, 1].max() - plot_points[:, 1].min(),
                              plot_points[:, 2].max() - plot_points[:, 2].min()]).max() / 2.0
        mid_x = (plot_points[:, 0].max() + plot_points[:, 0].min()) * 0.5
        mid_y = (plot_points[:, 1].max() + plot_points[:, 1].min()) * 0.5
        mid_z = (plot_points[:, 2].max() + plot_points[:, 2].min()) * 0.5
        ax.set_xlim(mid_x - max_range, mid_x + max_range)
        ax.set_ylim(mid_y - max_range, mid_y + max_range)
        ax.set_zlim(mid_z - max_range, mid_z + max_range)
        
        # Save to buffer
        buf = io.BytesIO()
        plt.savefig(buf, format='PNG', dpi=100, bbox_inches='tight', facecolor='black')
        buf.seek(0)
        plt.close(fig)
        
        # Convert to base64
        img_str = base64.b64encode(buf.getvalue()).decode()
        return f"data:image/png;base64,{img_str}"
    
    def reconstruct_3d_lung_volume(self, image, attention_map):
        """
        Complete 3D reconstruction pipeline
        Returns volume in mL and visualization
        """
        try:
            # Step 1-2: Estimate depth from intensity
            depth_map, consolidation_mask = self.estimate_depth_from_intensity(image, attention_map)
            
            # Step 3: Already have segmentation from attention map
            # Step 4: Create 3D point cloud
            points, colors, lung_mask = self.create_3d_point_cloud(
                image, attention_map, depth_map, consolidation_mask
            )
            
            # Step 5: Calculate volume
            pixel_to_cm = 40.0 / depth_map.shape[1]  # Assume 40cm width
            volume_ml, mesh_data = self.calculate_volume_marching_cubes(
                depth_map, consolidation_mask, pixel_to_cm
            )
            
            # Generate visualization
            visualization = self.visualize_3d_lung(points, colors, mesh_data)
            
            # Calculate additional statistics
            total_lung_volume_ml = np.sum(depth_map[lung_mask]) * (pixel_to_cm ** 2)
            infection_percentage_volume = (volume_ml / total_lung_volume_ml * 100) if total_lung_volume_ml > 0 else 0
            
            # Downsample point cloud for frontend (max 5000 points for performance)
            max_points = 5000
            if len(points) > max_points:
                indices = np.random.choice(len(points), max_points, replace=False)
                points_downsampled = points[indices]
                colors_downsampled = colors[indices]
            else:
                points_downsampled = points
                colors_downsampled = colors
            
            # Serialize mesh data if available
            mesh_serialized = None
            if mesh_data:
                verts, faces = mesh_data
                mesh_serialized = {
                    'vertices': verts.tolist(),
                    'faces': faces.tolist()
                }
            
            return {
                'infected_volume_ml': round(volume_ml, 2),
                'total_lung_volume_ml': round(total_lung_volume_ml, 2),
                'infection_percentage_volume': round(infection_percentage_volume, 2),
                'visualization': visualization,
                'point_count': len(points),
                'consolidation_zones': int(np.sum(consolidation_mask)),
                # 3D data for interactive rendering
                'point_cloud': {
                    'points': points_downsampled.tolist(),
                    'colors': colors_downsampled.tolist()
                },
                'mesh': mesh_serialized
            }
        except Exception as e:
            print(f"3D reconstruction error: {e}")
            import traceback
            traceback.print_exc()
            return {
                'infected_volume_ml': 0.0,
                'total_lung_volume_ml': 0.0,
                'infection_percentage_volume': 0.0,
                'visualization': None,
                'point_count': 0,
                'consolidation_zones': 0,
                'point_cloud': None,
                'mesh': None,
                'error': str(e)
            }
    
    # ==============================================================================
    # STATISTICAL SHAPE MODEL (SSM) FOR 3D RECONSTRUCTION
    # ==============================================================================
    
    def create_parametric_lung_model(self, target_size=(512, 512)):
        """
        Create a parametric lung shape model based on anatomical priors
        Simplified SSM without requiring CT database
        """
        h, w = target_size
        
        # Create base lung shape using ellipses (anatomical prior)
        # Right lung (left side of image in PA view)
        right_lung = np.zeros(target_size, dtype=np.float32)
        cv2.ellipse(right_lung, (int(w*0.25), int(h*0.5)), (int(w*0.22), int(h*0.4)), 0, 0, 360, 1, -1)
        
        # Left lung (right side of image in PA view)
        left_lung = np.zeros(target_size, dtype=np.float32)
        cv2.ellipse(left_lung, (int(w*0.75), int(h*0.5)), (int(w*0.22), int(h*0.4)), 0, 0, 360, 1, -1)
        
        # Combine
        lung_mask = (right_lung + left_lung) > 0
        
        # Create depth variation (lungs are deeper in center, shallower at edges)
        depth_base = np.zeros(target_size, dtype=np.float32)
        for i in range(h):
            for j in range(w):
                if lung_mask[i, j]:
                    # Distance from center
                    dist_from_center = np.sqrt((i - h/2)**2 + (j - w/2)**2)
                    max_dist = np.sqrt((h/2)**2 + (w/2)**2)
                    # Deeper in center (15-20cm), shallower at edges (5-10cm)
                    depth_base[i, j] = 15.0 - 10.0 * (dist_from_center / max_dist)
        
        return lung_mask, depth_base
    
    def fit_shape_model_to_xray(self, image, attention_map, lung_mask, depth_base):
        """
        Fit parametric shape model to X-ray using optimization
        Adjusts model parameters to match observed X-ray intensity
        """
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
        else:
            img_gray = img_array.astype(np.float32) / 255.0
        
        # Objective function: minimize difference between simulated and real X-ray
        def objective(params):
            scale, depth_offset = params
            
            # Adjust depth map
            depth_adjusted = depth_base * scale + depth_offset
            depth_adjusted = np.clip(depth_adjusted, 1.0, 25.0)
            
            # Simulate X-ray using Beer-Lambert: I = I0 * exp(-μ*d)
            MU_LUNG = 0.02
            simulated = np.exp(-MU_LUNG * depth_adjusted)
            simulated = simulated * lung_mask  # Only in lung regions
            
            # Compare with real X-ray (only in lung regions)
            diff = np.abs(simulated[lung_mask] - img_gray[lung_mask])
            return np.mean(diff)
        
        # Optimize
        result = minimize(objective, x0=[1.0, 0.0], method='Powell', bounds=[(0.5, 2.0), (-5.0, 5.0)])
        
        # Get optimized depth map
        scale, depth_offset = result.x
        depth_optimized = depth_base * scale + depth_offset
        depth_optimized = np.clip(depth_optimized, 1.0, 25.0)
        
        return depth_optimized
    
    def reconstruct_3d_ssm(self, image, attention_map):
        """
        Statistical Shape Model-based 3D reconstruction
        More accurate than pure depth estimation
        """
        try:
            # Create parametric model
            lung_mask, depth_base = self.create_parametric_lung_model((512, 512))
            
            # Fit model to X-ray
            depth_map = self.fit_shape_model_to_xray(image, attention_map, lung_mask, depth_base)
            
            # Map pneumonia to 3D using attention map
            attention_resized = cv2.resize(attention_map, (512, 512))
            consolidation_mask = (attention_resized > 0.3) & lung_mask
            
            # Create point cloud
            points, colors, _ = self.create_3d_point_cloud(
                image, attention_map, depth_map, consolidation_mask, (512, 512)
            )
            
            # Calculate volume
            pixel_to_cm = 40.0 / 512
            volume_ml, mesh_data = self.calculate_volume_marching_cubes(
                depth_map, consolidation_mask, pixel_to_cm
            )
            
            # Visualization
            visualization = self.visualize_3d_lung(points, colors, mesh_data)
            
            total_lung_volume_ml = np.sum(depth_map[lung_mask]) * (pixel_to_cm ** 2)
            infection_percentage_volume = (volume_ml / total_lung_volume_ml * 100) if total_lung_volume_ml > 0 else 0
            
            # Downsample point cloud for frontend (max 5000 points for performance)
            max_points = 5000
            if len(points) > max_points:
                indices = np.random.choice(len(points), max_points, replace=False)
                points_downsampled = points[indices]
                colors_downsampled = colors[indices]
            else:
                points_downsampled = points
                colors_downsampled = colors
            
            # Serialize mesh data if available
            mesh_serialized = None
            if mesh_data:
                verts, faces = mesh_data
                mesh_serialized = {
                    'vertices': verts.tolist(),
                    'faces': faces.tolist()
                }
            
            return {
                'method': 'Statistical Shape Model (SSM)',
                'infected_volume_ml': round(volume_ml, 2),
                'total_lung_volume_ml': round(total_lung_volume_ml, 2),
                'infection_percentage_volume': round(infection_percentage_volume, 2),
                'visualization': visualization,
                'point_count': len(points),
                'consolidation_zones': int(np.sum(consolidation_mask)),
                # 3D data for interactive rendering
                'point_cloud': {
                    'points': points_downsampled.tolist(),
                    'colors': colors_downsampled.tolist()
                },
                'mesh': mesh_serialized
            }
        except Exception as e:
            print(f"SSM reconstruction error: {e}")
            return None
    
    # ==============================================================================
    # ADVANCED ATTENTION INTERPRETABILITY
    # ==============================================================================
    
    def attention_rollout(self, model, processor, image, target_size=(512, 512)):
        """
        Attention Rollout: Trace attention through ALL ViT layers
        Better than GradCAM for understanding model reasoning
        """
        try:
            inputs = processor(images=image, return_tensors="pt").to(self.device)
            
            # Hook to capture attention from all layers
            attentions = []
            
            def hook_fn(module, input, output):
                if hasattr(output, 'attentions'):
                    attentions.append(output.attentions[0].detach().cpu())
            
            # Register hooks on all attention layers
            hooks = []
            if hasattr(model, 'vit'):
                for i, layer in enumerate(model.vit.encoder.layer):
                    if hasattr(layer, 'attention'):
                        hook = layer.attention.register_forward_hook(hook_fn)
                        hooks.append(hook)
            
            # Forward pass
            with torch.no_grad():
                outputs = model(**inputs)
            
            # Remove hooks
            for hook in hooks:
                hook.remove()
            
            if not attentions:
                # Fallback to standard GradCAM
                return self.get_gradcam_plusplus(model, processor, image, target_size)
            
            # Rollout: Multiply attention matrices
            # attentions[i] shape: [batch, heads, seq_len, seq_len]
            rolled_attention = attentions[0][0, 0, :, :]  # First layer, first head
            
            for attn in attentions[1:]:
                attn_matrix = attn[0, 0, :, :]  # First head
                rolled_attention = rolled_attention @ attn_matrix
            
            # Extract CLS token attention to patches
            # CLS token is usually at index 0
            cls_attention = rolled_attention[0, 1:]  # Skip CLS token itself
            
            # Reshape to spatial dimensions
            # ViT typically uses 16x16 patches for 224x224 image
            patch_size = int(np.sqrt(len(cls_attention)))
            if patch_size * patch_size == len(cls_attention):
                attention_2d = cls_attention.reshape(patch_size, patch_size)
                # Resize to target size
                attention_2d = cv2.resize(attention_2d.numpy(), target_size)
                return attention_2d
            else:
                # Fallback
                return self.get_gradcam_plusplus(model, processor, image, target_size)
                
        except Exception as e:
            print(f"Attention rollout error: {e}")
            # Fallback to GradCAM
            return self.get_gradcam_plusplus(model, processor, image, target_size)
    
    def get_shap_values(self, model, processor, image, background_images=None):
        """
        SHAP values for pixel-level attribution
        Requires SHAP library
        """
        if not SHAP_AVAILABLE:
            return None
        
        try:
            # Prepare background data (normal X-rays)
            if background_images is None:
                # Use a simple baseline (black image)
                background = np.zeros((224, 224, 3), dtype=np.uint8)
                background_images = [Image.fromarray(background)]
            
            # Create explainer
            explainer = shap.DeepExplainer(model, background_images)
            
            # Get SHAP values
            shap_values = explainer.shap_values(image)
            
            return shap_values
        except Exception as e:
            print(f"SHAP error: {e}")
            return None
    
    def map_anatomical_lobes(self, attention_map, target_size=(512, 512)):
        """
        Map attention to anatomical lung lobes
        RUL, RML, RLL, LUL, LLL
        """
        h, w = target_size
        
        # Define lobe regions (PA view X-ray coordinates)
        lobes = {
            'RUL': {  # Right Upper Lobe
                'mask': np.zeros(target_size, dtype=bool),
                'coords': (0, 0, w//2, int(h*0.33))
            },
            'RML': {  # Right Middle Lobe
                'mask': np.zeros(target_size, dtype=bool),
                'coords': (0, int(h*0.33), w//4, int(h*0.66))
            },
            'RLL': {  # Right Lower Lobe
                'mask': np.zeros(target_size, dtype=bool),
                'coords': (0, int(h*0.33), w//2, h)
            },
            'LUL': {  # Left Upper Lobe
                'mask': np.zeros(target_size, dtype=bool),
                'coords': (w//2, 0, w, int(h*0.4))
            },
            'LLL': {  # Left Lower Lobe
                'mask': np.zeros(target_size, dtype=bool),
                'coords': (w//2, int(h*0.4), w, h)
            }
        }
        
        # Create masks
        for lobe_name, lobe_data in lobes.items():
            x1, y1, x2, y2 = lobe_data['coords']
            lobe_data['mask'][y1:y2, x1:x2] = True
        
        # Calculate statistics for each lobe
        lobe_results = {}
        attention_resized = cv2.resize(attention_map, target_size)
        
        for lobe_name, lobe_data in lobes.items():
            lobe_mask = lobe_data['mask']
            lobe_attention = attention_resized[lobe_mask]
            
            if len(lobe_attention) > 0:
                mean_attention = np.mean(lobe_attention)
                max_attention = np.max(lobe_attention)
                affected_pixels = np.sum(lobe_attention > 0.3)
                total_pixels = len(lobe_attention)
                affected_percentage = (affected_pixels / total_pixels * 100) if total_pixels > 0 else 0
                
                # Determine severity
                if affected_percentage > 30:
                    severity = 'high'
                elif affected_percentage > 10:
                    severity = 'moderate'
                else:
                    severity = 'low'
                
                lobe_results[lobe_name] = {
                    'mean_attention': round(float(mean_attention), 3),
                    'max_attention': round(float(max_attention), 3),
                    'affected_percentage': round(affected_percentage, 1),
                    'severity': severity,
                    'full_name': {
                        'RUL': 'Right Upper Lobe',
                        'RML': 'Right Middle Lobe',
                        'RLL': 'Right Lower Lobe',
                        'LUL': 'Left Upper Lobe',
                        'LLL': 'Left Lower Lobe'
                    }[lobe_name]
                }
            else:
                lobe_results[lobe_name] = {
                    'mean_attention': 0.0,
                    'max_attention': 0.0,
                    'affected_percentage': 0.0,
                    'severity': 'low',
                    'full_name': {
                        'RUL': 'Right Upper Lobe',
                        'RML': 'Right Middle Lobe',
                        'RLL': 'Right Lower Lobe',
                        'LUL': 'Left Upper Lobe',
                        'LLL': 'Left Lower Lobe'
                    }[lobe_name]
                }
        
        return lobe_results
    
    def analyze_texture_pattern(self, attention_map, image):
        """Analyze texture: homogeneous, patchy, or interstitial"""
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            img_gray = img_array
        
        attention_resized = cv2.resize(attention_map, (512, 512))
        mask = attention_resized > 0.5
        
        if np.sum(mask) == 0:
            return 'none'
        
        masked_region = img_gray[mask]
        std = np.std(masked_region)
        
        if std < 20:
            return 'homogeneous'
        elif std < 40:
            return 'patchy'
        else:
            return 'interstitial'
    
    def detect_air_bronchogram(self, attention_map, image):
        """Detect air bronchograms (dark linear structures in consolidation)"""
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            img_gray = img_array
        
        attention_resized = cv2.resize(attention_map, (512, 512))
        consolidation = (attention_resized > 0.6) & (img_gray > 150)
        
        # Morphological opening to find tubular structures
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (1, 5))
        opened = cv2.morphologyEx(img_gray, cv2.MORPH_OPEN, kernel)
        
        air_bronchogram_mask = (opened < 100) & consolidation
        
        return bool(np.sum(air_bronchogram_mask) > 50)
    
    def detect_pleural_effusion(self, image):
        """Detect pleural effusion (blunted costophrenic angles)"""
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            img_gray = img_array
        
        h, w = img_gray.shape
        
        # Check bottom corners (costophrenic angles)
        right_corner = img_gray[int(h*0.8):h, int(w*0.3):int(w*0.5)]
        left_corner = img_gray[int(h*0.8):h, int(w*0.5):int(w*0.7)]
        
        right_bright = bool(np.mean(right_corner) > 140)
        left_bright = bool(np.mean(left_corner) > 140)
        
        return bool(right_bright or left_bright)
    
    def generate_medical_explanation(self, attention_map, image, lobe_results, ensemble_conf, pneumonia_type, texture, air_bronchogram, pleural_effusion, affected_percentage):
        """
        Generate natural language medical explanation in radiologist style
        """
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
    
    # ==============================================================================
    # MEDICAL GUIDELINES INTEGRATION
    # ==============================================================================
    
    def search_pubmed(self, query, max_results=5):
        """
        Search PubMed for relevant medical literature
        Returns list of papers with title, abstract, and URL
        """
        if not PUBMED_AVAILABLE:
            return []
        
        try:
            # Set email (required by PubMed API)
            Entrez.email = "pneumonia.ai@research.local"
            
            # Search for articles
            handle = Entrez.esearch(db="pubmed", term=query, retmax=max_results, sort="relevance")
            record = Entrez.read(handle)
            pubmed_ids = record["IdList"]
            
            if not pubmed_ids:
                return []
            
            # Fetch article details
            handle = Entrez.efetch(db="pubmed", id=pubmed_ids, rettype="abstract", retmode="xml")
            articles = Entrez.read(handle)
            
            results = []
            for article in articles['PubmedArticle']:
                try:
                    medline = article['MedlineCitation']
                    pmid = str(medline['PMID'])
                    article_data = medline['Article']
                    
                    title = str(article_data['ArticleTitle'])
                    
                    # Get abstract
                    abstract = ""
                    if 'Abstract' in article_data and 'AbstractText' in article_data['Abstract']:
                        abstract_texts = article_data['Abstract']['AbstractText']
                        if isinstance(abstract_texts, list):
                            abstract = " ".join([str(t) for t in abstract_texts])
                        else:
                            abstract = str(abstract_texts)
                    
                    # Get authors
                    authors = []
                    if 'AuthorList' in article_data:
                        for author in article_data['AuthorList']:
                            if 'LastName' in author and 'ForeName' in author:
                                authors.append(f"{author['ForeName']} {author['LastName']}")
                    
                    # Get publication year
                    year = ""
                    if 'PubDate' in article_data:
                        pub_date = article_data['PubDate']
                        if 'Year' in pub_date:
                            year = str(pub_date['Year'])
                    
                    results.append({
                        'title': title,
                        'abstract': abstract[:500] if len(abstract) > 500 else abstract,  # Limit length
                        'url': f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                        'pmid': pmid,
                        'authors': authors[:3],  # First 3 authors
                        'year': year
                    })
                except Exception as e:
                    print(f"Error parsing PubMed article: {e}")
                    continue
            
            return results
        except Exception as e:
            print(f"PubMed search error: {e}")
            return []
    
    def get_cdc_guidelines(self):
        """
        Get CDC pneumonia treatment guidelines
        Returns cached guidelines (since web scraping may be slow)
        """
        # Cached CDC guidelines for pneumonia treatment
        # In production, this could be scraped or fetched from API
        guidelines = [
            {
                'source': 'CDC - Community-Acquired Pneumonia Treatment',
                'condition': 'Community-Acquired Pneumonia (CAP)',
                'recommendation': 'Empiric antibiotic therapy should be initiated promptly. For outpatient treatment: Amoxicillin 1g TID or Doxycycline 100mg BID. For hospitalized patients: Ceftriaxone 1-2g IV q24h + Azithromycin 500mg IV q24h.',
                'evidence_level': 'High',
                'url': 'https://www.cdc.gov/pneumonia/hcp/treatment.html',
                'organization': 'CDC'
            },
            {
                'source': 'CDC - Severe Pneumonia Management',
                'condition': 'Severe Community-Acquired Pneumonia',
                'recommendation': 'ICU admission recommended for patients with severe CAP. Empiric broad-spectrum antibiotics: Ceftriaxone 2g IV q24h + Azithromycin 500mg IV q24h. Consider vancomycin if MRSA suspected.',
                'evidence_level': 'High',
                'url': 'https://www.cdc.gov/pneumonia/hcp/treatment.html',
                'organization': 'CDC'
            }
        ]
        
        return guidelines
    
    def get_who_guidelines(self):
        """
        Get WHO pneumonia guidelines
        """
        guidelines = [
            {
                'source': 'WHO - Pneumonia Treatment Guidelines',
                'condition': 'Pneumonia in Adults',
                'recommendation': 'First-line treatment: Amoxicillin 1g TID for 5-7 days. For severe cases: Ceftriaxone 1-2g IV q24h. Oxygen therapy to maintain SpO2 >90%.',
                'evidence_level': 'High',
                'url': 'https://www.who.int/publications/i/item/9789241548151',
                'organization': 'WHO'
            }
        ]
        
        return guidelines
    
    def extract_treatment_recommendations(self, text):
        """
        Extract treatment-related sentences using NLP keywords
        """
        if not text:
            return []
        
        # Split into sentences
        sentences = re.split(r'[.!?]+', text)
        
        # Keywords indicating treatment recommendations
        treatment_keywords = [
            'recommend', 'should', 'treatment', 'therapy', 'antibiotic',
            'management', 'first-line', 'empiric', 'guideline', 'dose',
            'mg', 'IV', 'PO', 'q24h', 'TID', 'BID', 'ceftriaxone',
            'azithromycin', 'amoxicillin', 'levofloxacin', 'doxycycline'
        ]
        
        relevant_sentences = []
        for sentence in sentences:
            sentence_lower = sentence.lower().strip()
            if len(sentence_lower) > 20 and any(keyword in sentence_lower for keyword in treatment_keywords):
                relevant_sentences.append(sentence.strip())
        
        return relevant_sentences[:5]  # Limit to 5 most relevant
    
    def match_findings_to_guidelines(self, diagnosis, severity, pneumonia_type, affected_percentage, complications):
        """
        Match AI findings to relevant medical guidelines and evidence
        """
        recommendations = []
        
        # Build PubMed query based on findings
        query_parts = []
        
        if pneumonia_type == "BACTERIAL":
            query_parts.append("bacterial pneumonia")
            query_parts.append("community-acquired bacterial pneumonia treatment")
        elif pneumonia_type == "VIRAL":
            query_parts.append("viral pneumonia")
            query_parts.append("viral pneumonia management")
        else:
            query_parts.append("pneumonia diagnosis treatment")
        
        if severity in ["SEVERE", "CRITICAL"]:
            query_parts.append("severe pneumonia ICU")
        
        if complications.get('ardsRisk', 0) > 50:
            query_parts.append("ARDS pneumonia")
        
        if complications.get('sepsisRisk', 0) > 50:
            query_parts.append("sepsis pneumonia")
        
        # Search PubMed for each query
        all_papers = []
        for query in query_parts[:3]:  # Limit to 3 queries
            papers = self.search_pubmed(query, max_results=3)
            all_papers.extend(papers)
        
        # Remove duplicates by PMID
        seen_pmids = set()
        unique_papers = []
        for paper in all_papers:
            if paper['pmid'] not in seen_pmids:
                seen_pmids.add(paper['pmid'])
                unique_papers.append(paper)
        
        # Extract treatment recommendations from papers
        for paper in unique_papers[:5]:  # Limit to 5 papers
            treatment_sentences = self.extract_treatment_recommendations(paper.get('abstract', ''))
            
            if treatment_sentences or 'guideline' in paper['title'].lower():
                evidence_level = 'High' if 'guideline' in paper['title'].lower() else 'Moderate'
                
                recommendations.append({
                    'source': paper['title'],
                    'evidence': treatment_sentences if treatment_sentences else [paper.get('abstract', '')[:200]],
                    'url': paper['url'],
                    'evidence_level': evidence_level,
                    'pmid': paper['pmid'],
                    'year': paper.get('year', ''),
                    'authors': paper.get('authors', []),
                    'type': 'Research Paper'
                })
        
        # Add CDC guidelines
        cdc_guidelines = self.get_cdc_guidelines()
        for guideline in cdc_guidelines:
            # Match guideline to severity
            if severity in ["SEVERE", "CRITICAL"] and "severe" in guideline['condition'].lower():
                recommendations.append({
                    'source': guideline['source'],
                    'evidence': [guideline['recommendation']],
                    'url': guideline['url'],
                    'evidence_level': guideline['evidence_level'],
                    'organization': guideline['organization'],
                    'type': 'Clinical Guideline'
                })
            elif severity not in ["SEVERE", "CRITICAL"] and "severe" not in guideline['condition'].lower():
                recommendations.append({
                    'source': guideline['source'],
                    'evidence': [guideline['recommendation']],
                    'url': guideline['url'],
                    'evidence_level': guideline['evidence_level'],
                    'organization': guideline['organization'],
                    'type': 'Clinical Guideline'
                })
        
        # Add WHO guidelines
        who_guidelines = self.get_who_guidelines()
        recommendations.extend([{
            'source': g['source'],
            'evidence': [g['recommendation']],
            'url': g['url'],
            'evidence_level': g['evidence_level'],
            'organization': g['organization'],
            'type': 'Clinical Guideline'
        } for g in who_guidelines])
        
        return recommendations[:8]  # Limit to 8 total recommendations
    
    def generate_evidence_based_treatment(self, ai_results, guidelines):
        """
        Generate evidence-based treatment protocol based on AI findings and guidelines
        """
        severity = ai_results.get('severity', 'MILD')
        pneumonia_type = ai_results.get('pneumoniaType', 'UNKNOWN')
        affected_percentage = ai_results.get('affectedAreas', {}).get('total', 0)
        complications = ai_results.get('complications', {})
        
        treatment_protocol = {
            'severity': severity,
            'recommendations': [],
            'antibiotics': [],
            'monitoring': [],
            'follow_up': []
        }
        
        if severity == "CRITICAL":
            treatment_protocol['recommendations'].append("Immediate ICU admission recommended")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Ceftriaxone',
                    'dose': '2g IV',
                    'frequency': 'q24h',
                    'rationale': 'Broad-spectrum coverage for severe CAP per ATS/IDSA 2019 guidelines'
                },
                {
                    'drug': 'Azithromycin',
                    'dose': '500mg IV',
                    'frequency': 'q24h',
                    'rationale': 'Atypical pathogen coverage'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Continuous pulse oximetry',
                'Serial chest X-rays every 48-72 hours',
                'Daily clinical assessment',
                'Monitor for ARDS/sepsis complications'
            ]
            treatment_protocol['follow_up'] = [
                'Reassess in 48-72 hours',
                'Consider de-escalation if improving',
                'ICU discharge criteria: stable vitals, improving oxygenation'
            ]
            
        elif severity == "SEVERE":
            treatment_protocol['recommendations'].append("Hospital admission for observation and IV antibiotics")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Ceftriaxone',
                    'dose': '1-2g IV',
                    'frequency': 'q24h',
                    'rationale': 'First-line treatment for hospitalized CAP'
                },
                {
                    'drug': 'Levofloxacin',
                    'dose': '750mg IV',
                    'frequency': 'q24h',
                    'rationale': 'Alternative monotherapy option'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Oxygen therapy to maintain SpO2 >90%',
                'Chest X-ray in 48-72 hours',
                'Daily clinical assessment'
            ]
            treatment_protocol['follow_up'] = [
                'Consider transition to oral antibiotics if improving after 24-48 hours',
                'Discharge when afebrile, stable, and able to take oral medications'
            ]
            
        elif severity == "MODERATE":
            treatment_protocol['recommendations'].append("Outpatient management with close monitoring")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Amoxicillin',
                    'dose': '1g PO',
                    'frequency': 'TID',
                    'rationale': 'First-line for mild-moderate CAP per CDC guidelines'
                },
                {
                    'drug': 'Doxycycline',
                    'dose': '100mg PO',
                    'frequency': 'BID',
                    'rationale': 'Alternative for penicillin-allergic patients'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Home monitoring of symptoms',
                'Return if worsening (fever, dyspnea, chest pain)'
            ]
            treatment_protocol['follow_up'] = [
                'Follow-up in 48-72 hours',
                'Reassess if no improvement after 3 days'
            ]
            
        else:  # MILD
            treatment_protocol['recommendations'].append("Outpatient management appropriate")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Amoxicillin',
                    'dose': '500mg-1g PO',
                    'frequency': 'TID',
                    'rationale': 'Standard treatment for mild CAP'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Symptom monitoring at home'
            ]
            treatment_protocol['follow_up'] = [
                'Follow-up if symptoms persist >5 days'
            ]
        
        # Add duration
        treatment_protocol['duration'] = '5-7 days' if severity in ["CRITICAL", "SEVERE"] else '5-7 days'
        
        # Add special considerations based on complications
        if complications.get('ardsRisk', 0) > 50:
            treatment_protocol['recommendations'].append("High ARDS risk - consider early mechanical ventilation if needed")
        
        if complications.get('sepsisRisk', 0) > 50:
            treatment_protocol['recommendations'].append("High sepsis risk - monitor for organ dysfunction")
        
        return treatment_protocol
    
    def analyze_xray(self, image_path):
        """
        Complete X-ray analysis that works for both CLI and API.
        Returns a dictionary of results.
        """
        # 1. Handle Input (File path vs PIL Image)
        if isinstance(image_path, str):
            try:
                image = Image.open(image_path).convert('RGB')
            except Exception as e:
                print(f"Error opening image: {e}")
                raise
        else:
            image = image_path.convert('RGB')
        # 2. Run Ensemble Prediction
        results, ensemble_conf, pneumonia_type = self.ensemble_prediction(image)
         
        # 3. Generate Attention Maps - Now includes quaternary and Attention Rollout
        attention_maps = []
        attention_rollout_maps = []
        weights = []
        
        for key in ['primary', 'secondary', 'classifier', 'tertiary', 'quaternary']:
            if self.models.get(key):
                try:
                    # Standard attention
                    attention = self.get_attention_map(
                        self.models[key],
                        self.processors[key],
                        image,
                        target_size=(512, 512)
                    )
                    attention_maps.append(attention)
                    
                    # Attention Rollout (more interpretable)
                    try:
                        rollout = self.attention_rollout(
                            self.models[key],
                            self.processors[key],
                            image,
                            target_size=(512, 512)
                        )
                        attention_rollout_maps.append(rollout)
                    except:
                        # Fallback to standard attention
                        attention_rollout_maps.append(attention)
                    
                    model_conf = results[key]['pneumonia_conf'] / 100.0
                    weights.append(model_conf)
                except Exception:
                    continue
        
        # 4. Combine Attention Maps
        if attention_maps and weights:
            total_weight = sum(weights) + 1e-8
            normalized_weights = [w / total_weight for w in weights]
            avg_attention = sum(w * am for w, am in zip(normalized_weights, attention_maps))
            
            # Combine rollout maps
            if attention_rollout_maps:
                avg_rollout = sum(w * am for w, am in zip(normalized_weights, attention_rollout_maps))
            else:
                avg_rollout = avg_attention
        else:
            avg_attention = np.zeros((512, 512))
            avg_rollout = np.zeros((512, 512))
        
        # 4b. Anatomical Lobe Mapping
        lobe_results = self.medical_explainer.map_anatomical_lobes(avg_attention)
        
        # 4c. Texture and Feature Analysis
        texture = self.medical_explainer.analyze_texture_pattern(avg_attention, image)
        air_bronchogram = self.medical_explainer.detect_air_bronchogram(avg_attention, image)
        pleural_effusion = self.medical_explainer.detect_pleural_effusion(image)
         
        # 5. Enhance and Visualize
        avg_attention = self.enhance_pneumonia_regions(avg_attention, image)
         
        # Create standard visualizations for calculations (masks etc)
        regions = self.get_infected_regions(avg_attention, threshold=0.2)  # Research-grade: very low threshold for all spots
        complications = self.predict_complications(ensemble_conf, regions, pneumonia_type)
         
        # NEW: Generate infection prediction
        infection_prediction = self.generate_infection_prediction(regions['total'])
         
        # NEW: Generate what-if scenarios
        what_if_scenarios = self.generate_what_if_scenarios(avg_attention, regions['total'], image)
        
        # NEW: 3D Lung Volume Reconstruction (try SSM first, fallback to depth estimation)
        lung_3d_data = None
        if ensemble_conf > 30:  # Only reconstruct if pneumonia is likely
            print("🔬 Starting 3D lung volume reconstruction...")
            # Try SSM first (more accurate)
            lung_3d_data = self.lung_3d.reconstruct_3d_ssm(image, avg_attention)
            if lung_3d_data is None:
                # Fallback to depth estimation
                lung_3d_data = self.lung_3d.reconstruct_3d_lung_volume(image, avg_attention)
                if lung_3d_data:
                    lung_3d_data['method'] = 'Beer-Lambert Depth Estimation'
            if lung_3d_data:
                print(f"   ✓ Infected volume: {lung_3d_data['infected_volume_ml']:.2f} mL ({lung_3d_data.get('method', 'Unknown method')})")
        
        # NEW: Generate Medical Explanation
        medical_explanation, detailed_analysis = self.medical_explainer.generate_medical_explanation(
            avg_attention, image, lobe_results, ensemble_conf, pneumonia_type,
            texture, air_bronchogram, pleural_effusion, regions['total']
        )
        
        # NEW: Medical Guidelines Integration
        print("📚 Searching medical literature and guidelines...")
        ai_results_for_guidelines = {
            'diagnosis': "PNEUMONIA DETECTED" if ensemble_conf > 50 else "NORMAL",
            'confidence': ensemble_conf,
            'severity': "CRITICAL" if regions['total'] > 40 else "SEVERE" if regions['total'] > 25 else "MODERATE" if regions['total'] > 15 else "MILD",
            'pneumoniaType': pneumonia_type,
            'affectedAreas': {'total': regions['total']},
            'complications': complications
        }
        
        medical_guidelines = self.guidelines_matcher.match_findings_to_guidelines(
            ai_results_for_guidelines['diagnosis'],
            ai_results_for_guidelines['severity'],
            pneumonia_type,
            regions['total'],
            complications
        )
        
        treatment_protocol = self.guidelines_matcher.generate_evidence_based_treatment(
            ai_results_for_guidelines,
            medical_guidelines
        )
        
        # 6. Generate All Visualizations for Frontend - Enhanced clear heatmap
        visualizations = self.generate_all_visualizations(
            image, avg_attention, regions, results,
            ensemble_conf, pneumonia_type, complications
        )
        
        # Add 3D visualization if available
        if lung_3d_data and lung_3d_data.get('visualization'):
            visualizations['lung_3d'] = lung_3d_data['visualization']
        
        # Add Attention Rollout visualization
        if avg_rollout is not None:
            rollout_vis = cv2.applyColorMap((avg_rollout * 255).astype(np.uint8), cv2.COLORMAP_JET)
            rollout_vis = cv2.cvtColor(rollout_vis, cv2.COLOR_BGR2RGB)
            img_array = np.array(image.resize((512, 512)))
            if len(img_array.shape) == 2:
                img_array = cv2.cvtColor(img_array, cv2.COLOR_GRAY2RGB)
            rollout_overlay = (img_array * 0.4 + rollout_vis * 0.6).astype(np.uint8)
            visualizations['attention_rollout'] = numpy_to_base64(rollout_overlay)
         
        # 7. Build Response Dictionary - Now includes new features
        response = {
            # Primary Results
            "ensembleConfidence": round(ensemble_conf, 1),
            "diagnosis": "PNEUMONIA DETECTED" if ensemble_conf > 50 else "NORMAL",
            "pneumoniaType": pneumonia_type,
            "severity": "CRITICAL" if regions['total'] > 40 else "SEVERE" if regions['total'] > 25 else "MODERATE" if regions['total'] > 15 else "MILD",
            
            # Model Results
            "models": {
                key: {
                    "confidence": round(result['pneumonia_conf'], 1),
                    "label": "PNEUMONIA" if result['pneumonia_conf'] > 50 else "NORMAL"
                }
                for key, result in results.items()
            },
            
            # Affected Areas
            "affectedAreas": {
                "critical": {
                    "percentage": round(regions['high'][2], 1),
                    "zones": len(regions['high'][1])
                },
                "highRisk": {
                    "percentage": round(regions['medium'][2], 1),
                    "zones": len(regions['medium'][1])
                },
                "moderate": {
                    "percentage": round(regions['low'][2], 1),
                    "zones": len(regions['low'][1])
                },
                "total": round(regions['total'], 1)
            },
            
            # Complications
            "complications": {
                "ardsRisk": round(complications['ards_risk'], 1),
                "sepsisRisk": round(complications['sepsis_risk'], 1),
                "icuAdmission": round(complications['icu_admission'], 1),
                "ventilationNeed": round(complications['ventilation_need'], 1),
                "mortalityRisk": complications['mortality_risk'],
                "mortalityScore": round(complications['mortality_score'], 1),
                "estimatedLOS": complications['estimated_los']
            },
            
            # NEW: Infection Prediction
            "infectionPrediction": {
                "peakDay": infection_prediction['peak_day'],
                "peakPercentage": round(infection_prediction['peak_percentage'], 1),
                "currentInfection": round(infection_prediction['current_infection'], 1),
                "plotData": infection_prediction['plot_data']
            },
            
            # NEW: What-If Scenarios
            "whatIfScenarios": [
                {
                    "name": s['name'],
                    "description": s['description'],
                    "peakDay": s['peak_day'],
                    "peakPercentage": round(s['peak_percentage'], 1),
                    "plotData": s['plot_data'],
                    "visualization": s['visualization']
                }
                for s in what_if_scenarios
            ],
            
            # Visualizations (Base64) - Enhanced clear heatmap is now 'overlay'
            "visualizations": visualizations,
            
            # NEW: 3D Lung Volume Reconstruction
            "lung3D": lung_3d_data if lung_3d_data else None,
            
            # NEW: Anatomical Lobe Analysis
            "lobeAnalysis": lobe_results,
            
            # NEW: Medical Explanation
            "medicalExplanation": {
                "summary": medical_explanation,
                "detailed": detailed_analysis,
                "texture": texture,
                "airBronchogram": air_bronchogram,
                "pleuralEffusion": pleural_effusion
            },
            
            # NEW: Medical Guidelines & Evidence
            "medicalGuidelines": {
                "guidelines": medical_guidelines,
                "treatmentProtocol": treatment_protocol
            },
            
            # Recommendations
            "recommendations": self.generate_recommendations(ensemble_conf, regions['total'])
        }
        def _to_serializable(obj):
            if isinstance(obj, dict):
                return {k: _to_serializable(v) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [_to_serializable(item) for item in obj]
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

        response = _to_serializable(response)
        return response
   
    def print_results(self, results, ensemble_conf, pneumonia_type, regions, complications):
        """Print comprehensive results"""
        print("\n" + "="*80)
        print("DETECTION RESULTS".center(80))
        print("="*80)
         
        for name, result in results.items():
            print(f"\n{name.upper()} Model:")
            print(f" Pneumonia Confidence: {result['pneumonia_conf']:.2f}%")
            for label, prob in zip(result['labels'], result['probs']):
                print(f" • {label:12s}: {prob*100:6.2f}%")
         
        print(f"\n{'='*80}")
        print("ENSEMBLE DIAGNOSIS".center(80))
        print(f"{'='*80}")
        print(f" Final Pneumonia Confidence: {ensemble_conf:.2f}%")
        print(f" Diagnosis: {'PNEUMONIA DETECTED' if ensemble_conf > 50 else 'NORMAL'}")
        print(f" Pneumonia Type: {pneumonia_type}")
         
        print(f"\n{'='*80}")
        print("AFFECTED AREA ANALYSIS".center(80))
        print(f"{'='*80}")
        print(f" Critical Regions: {regions['high'][2]:.2f}% ({len(regions['high'][1])} zones)")
        print(f" High-Risk Regions: {regions['medium'][2]:.2f}% ({len(regions['medium'][1])} zones)")
        print(f" Moderate Risk: {regions['low'][2]:.2f}% ({len(regions['low'][1])} zones)")
        print(f" TOTAL AFFECTED: {regions['total']:.2f}%")
         
        severity = "CRITICAL" if regions['total'] > 40 else "SEVERE" if regions['total'] > 25 else "MODERATE" if regions['total'] > 15 else "MILD"
        print(f" Severity: {severity}")
         
        print(f"\n{'='*80}")
        print("COMPLICATION RISK ASSESSMENT".center(80))
        print(f"{'='*80}")
        print(f" ARDS Risk: {complications['ards_risk']:.1f}%")
        print(f" Sepsis Risk: {complications['sepsis_risk']:.1f}%")
        print(f" ICU Admission: {complications['icu_admission']:.1f}%")
        print(f" Ventilation Need: {complications['ventilation_need']:.1f}%")
        print(f" Mortality Risk: {complications['mortality_risk']} ({complications['mortality_score']:.1f})")
        print(f" Est. Hospital Stay: {complications['estimated_los']} days")
        print("="*80 + "\n")
   
    def generate_all_visualizations(self, image, avg_attention, regions, results,
                                     ensemble_conf, pneumonia_type, complications):
        # Resize image to standard size for processing
        img_resized = image.resize((512, 512))
        img_array = np.array(img_resized)
         
        # 1. Original Image (preprocessed)
        enhanced_image = self.preprocess_image(image).resize((512, 512))
        enhanced_array = np.array(enhanced_image)
         
        # 2. Pure Heatmap - Research-grade JET colormap for better spot visualization
        heatmap_colored = cv2.applyColorMap(
            (avg_attention * 255).astype(np.uint8),
            cv2.COLORMAP_JET  # JET provides better differentiation of all spot intensities
        )
        heatmap_colored = cv2.cvtColor(heatmap_colored, cv2.COLOR_BGR2RGB)
        
        # 3. Advanced Overlay - Enhanced blending with adaptive alpha
        # Create adaptive blending based on attention intensity
        attention_normalized = (avg_attention - avg_attention.min()) / (avg_attention.max() - avg_attention.min() + 1e-8)
        alpha_map = np.clip(attention_normalized * 0.8 + 0.2, 0.2, 0.85)  # Adaptive alpha
        alpha_3d = np.stack([alpha_map] * 3, axis=-1)
        overlay = (img_array * (1 - alpha_3d) + heatmap_colored * alpha_3d).astype(np.uint8)
         
        # 4. Attention Map (grayscale normalized)
        attention_normalized = ((avg_attention - avg_attention.min()) /
                                (avg_attention.max() - avg_attention.min() + 1e-8) * 255).astype(np.uint8)
         
        # 5. Critical Regions Mask
        critical_mask = regions['high'][0]
        critical_colored = np.zeros((512, 512, 3), dtype=np.uint8)
        critical_colored[critical_mask > 0] = [220, 38, 38] # Red
         
        # 6. High-Risk Regions Mask
        high_risk_mask = regions['medium'][0]
        high_risk_colored = np.zeros((512, 512, 3), dtype=np.uint8)
        high_risk_colored[high_risk_mask > 0] = [251, 146, 60] # Orange
         
        # 7. Moderate Risk Regions Mask
        moderate_mask = regions['low'][0]
        moderate_colored = np.zeros((512, 512, 3), dtype=np.uint8)
        moderate_colored[moderate_mask > 0] = [250, 204, 21] # Yellow
         
        # 8. Combined Risk Zones on Original
        risk_overlay = img_array.copy()
        risk_overlay[critical_mask > 0] = (risk_overlay[critical_mask > 0] * 0.5 +
                                            np.array([220, 38, 38]) * 0.5).astype(np.uint8)
        risk_overlay[high_risk_mask > 0] = (risk_overlay[high_risk_mask > 0] * 0.5 +
                                             np.array([251, 146, 60]) * 0.5).astype(np.uint8)
        risk_overlay[moderate_mask > 0] = (risk_overlay[moderate_mask > 0] * 0.5 +
                                            np.array([250, 204, 21]) * 0.5).astype(np.uint8)
            
        # 9. Contoured Image - Thicker contours for clarity
        contoured = img_array.copy()
        if len(regions['high'][1]) > 0:
            cv2.drawContours(contoured, regions['high'][1], -1, (220, 38, 38), 4)  # Thicker
        if len(regions['medium'][1]) > 0:
            cv2.drawContours(contoured, regions['medium'][1], -1, (251, 146, 60), 3)
        if len(regions['low'][1]) > 0:
            cv2.drawContours(contoured, regions['low'][1], -1, (250, 204, 21), 2)
            
        # Return dict using global helper
        return {
            'original': numpy_to_base64(img_array),
            'enhanced': numpy_to_base64(enhanced_array),
            'heatmap': numpy_to_base64(heatmap_colored),
            'overlay': numpy_to_base64(overlay),  # This is the clear GradCAM heatmap for frontend
            'attention': numpy_to_base64(attention_normalized),
            'critical_mask': numpy_to_base64(critical_colored),
            'high_risk_mask': numpy_to_base64(high_risk_colored),
            'moderate_mask': numpy_to_base64(moderate_colored),
            'risk_overlay': numpy_to_base64(risk_overlay),
            'contoured': numpy_to_base64(contoured)
        }
    # --------------------------------------------------------------------------
    # NEW METHOD: Generate Recommendations
    # --------------------------------------------------------------------------
    def generate_recommendations(self, ensemble_conf, total_affected):
        """Generate clinical recommendations based on analysis"""
        if ensemble_conf > 80:
            return [
                "URGENT: Immediate clinical intervention required",
                "Initiate broad-spectrum antibiotics immediately",
                "Consider ICU admission for continuous monitoring",
                "Follow-up imaging recommended in 48-72 hours"
            ]
        elif ensemble_conf > 60:
            return [
                "Clinical correlation strongly recommended",
                "Initiate appropriate antibiotic treatment",
                "Close monitoring advised over next 48 hours",
                "Repeat imaging if symptoms worsen"
            ]
        elif ensemble_conf > 40:
            return [
                "Moderate suspicion of pneumonia present",
                "Clinical evaluation and labs advised",
                "Consider additional diagnostic tests",
                "Monitor patient symptoms closely"
            ]
        else:
            return [
                "No significant radiological findings detected",
                "Routine follow-up if symptoms persist",
                "Monitor clinical progression",
                "Consider alternative diagnoses if symptomatic"
            ]
# ==============================================================================
# 3. MAIN EXECUTION (OUTSIDE THE CLASS)
# ==============================================================================
def main():
    """Main execution"""
    print("\n" + "="*80)
    print("ADVANCED PNEUMONIA DETECTION & RISK ASSESSMENT SYSTEM".center(80))
    print("="*80)
    print("Multi-Model Ensemble | Deep Learning | Clinical Risk Prediction | What-If Scenarios".center(80))
    print("="*80)
   
    detector = AdvancedPneumoniaDetector()
   
    try:
        detector.load_models()
        print("Models loaded successfully.")
    except Exception as e:
        print(f"\nERROR: {str(e)}")
        return
   
    print("\n✓ Opening file selection dialog...")
    image_path = open_file_dialog()
   
    if not image_path:
        print("\n✗ No file selected.")
        return
   
    if not os.path.exists(image_path):
        print(f"\n✗ File not found: {image_path}")
        return
   
    print(f"✓ Selected: {os.path.basename(image_path)}")
   
    try:
        # result is now a dictionary
        result = detector.analyze_xray(image_path)
         
        # Extract for printing
        results = result['models']
        ensemble_conf = result['ensembleConfidence']
        pneumonia_type = result['pneumoniaType']
        regions = {'high': (None, None, result['affectedAreas']['critical']['percentage']),
                   'medium': (None, None, result['affectedAreas']['highRisk']['percentage']),
                   'low': (None, None, result['affectedAreas']['moderate']['percentage']),
                   'total': result['affectedAreas']['total']}
        complications = result['complications']
        detector.print_results(results, ensemble_conf, pneumonia_type, regions, complications)
         
        print("\n" + "="*80)
        print("ANALYSIS COMPLETE".center(80))
        print(f"Diagnosis: {result['diagnosis']}")
        print(f"Confidence: {result['ensembleConfidence']}%")
        print(f"Severity: {result['severity']}")
        print(f"Peak Infection Day: {result['infectionPrediction']['peakDay']}")
        print("="*80 + "\n")
         
    except Exception as e:
        print(f"\n✗ Analysis failed: {str(e)}")
        import traceback
        traceback.print_exc()
if __name__ == "__main__":
    main()