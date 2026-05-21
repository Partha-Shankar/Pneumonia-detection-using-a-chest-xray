# ==============================================================================
# reconstruction_3d.py - 3D Lung Volume Reconstruction Module
# ==============================================================================
import io
import base64
import numpy as np
import cv2
import matplotlib.pyplot as plt
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.optimize import minimize
try:
    from skimage import measure
except ImportError:
    print("Warning: skimage not available, using scipy alternative")
    from scipy.ndimage import label as measure
try:
    from mpl_toolkits.mplot3d import Axes3D
    from mpl_toolkits.mplot3d.art3d import Poly3DCollection
except ImportError:
    print("Warning: 3D plotting tools not available")
    Axes3D = None
    Poly3DCollection = None

from utils import numpy_to_base64

class Lung3DReconstructor:
    """3D Lung Volume Reconstruction using depth estimation and shape models"""
    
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
        depth_map[consolidation_mask] = -np.log(img_normalized[consolidation_mask] + 0.01) / MU_CONSOLIDATION
        depth_map[normal_mask] = -np.log(img_normalized[normal_mask] + 0.01) / MU_LUNG
        depth_map[bone_mask] = -np.log(img_normalized[bone_mask] + 0.01) / MU_BONE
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
        pixel_to_cm = 40.0 / w  # Assume X-ray width is 40cm
        X_cm = X * pixel_to_cm
        Y_cm = Y * pixel_to_cm
        Z_cm = depth_map  # Already in cm
        
        # Create point cloud: only include lung regions
        lung_mask = (consolidation_mask) | (depth_map > 1.0) & (depth_map < 25.0)
        
        points = np.stack([
            X_cm[lung_mask].flatten(),
            Y_cm[lung_mask].flatten(),
            Z_cm[lung_mask].flatten()
        ], axis=1)
        
        # Get colors for visualization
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
        """
        h, w = depth_map.shape
        
        # Determine grid dimensions
        max_depth = int(np.ceil(depth_map.max()))
        depth_resolution = max(1, max_depth // 20)  # Adaptive resolution
        
        # Create 3D volume grid
        volume = np.zeros((h, w, max_depth // depth_resolution + 1), dtype=np.float32)
        
        # Fill volume
        for i in range(h):
            for j in range(w):
                depth_val = int(depth_map[i, j] / depth_resolution)
                depth_val = min(depth_val, volume.shape[2] - 1)
                if consolidation_mask[i, j]:
                    volume[i, j, :depth_val+1] = 1.0
                elif depth_map[i, j] > 1.0:
                    volume[i, j, :depth_val+1] = 0.5
        
        try:
            consolidation_volume = (volume > 0.8).astype(np.uint8)
            
            if np.sum(consolidation_volume) == 0:
                return 0.0, None
            
            # Apply marching cubes
            if hasattr(measure, 'marching_cubes'):
                verts, faces, normals, values = measure.marching_cubes(
                    consolidation_volume, level=0.5, spacing=(pixel_to_cm, pixel_to_cm, depth_resolution)
                )
            else:
                raise ImportError("skimage.measure.marching_cubes not available")
            
            # Calculate volume
            volume_ml = 0.0
            for face in faces:
                v0, v1, v2 = verts[face]
                vol = np.abs(np.dot(v0, np.cross(v1, v2))) / 6.0
                volume_ml += vol
            
            return volume_ml, (verts, faces)
        except Exception as e:
            print(f"Marching cubes error: {e}")
            # Fallback: approximate volume
            pixel_area_cm2 = pixel_to_cm ** 2
            total_volume = np.sum(depth_map[consolidation_mask]) * pixel_area_cm2
            return total_volume, None
    
    def visualize_3d_lung(self, points, colors, mesh_data, output_size=(800, 600)):
        """Generate 3D visualization of lung model"""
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
        """Complete 3D reconstruction pipeline"""
        try:
            # Step 1-2: Estimate depth from intensity
            depth_map, consolidation_mask = self.estimate_depth_from_intensity(image, attention_map)
            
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
            
            # Downsample point cloud for frontend
            max_points = 5000
            if len(points) > max_points:
                indices = np.random.choice(len(points), max_points, replace=False)
                points_downsampled = points[indices]
                colors_downsampled = colors[indices]
            else:
                points_downsampled = points
                colors_downsampled = colors
            
            # Serialize mesh data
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
    
    def create_parametric_lung_model(self, target_size=(512, 512)):
        """Create a parametric lung shape model based on anatomical priors"""
        h, w = target_size
        
        # Create base lung shape using ellipses
        right_lung = np.zeros(target_size, dtype=np.float32)
        cv2.ellipse(right_lung, (int(w*0.25), int(h*0.5)), (int(w*0.22), int(h*0.4)), 0, 0, 360, 1, -1)
        
        left_lung = np.zeros(target_size, dtype=np.float32)
        cv2.ellipse(left_lung, (int(w*0.75), int(h*0.5)), (int(w*0.22), int(h*0.4)), 0, 0, 360, 1, -1)
        
        lung_mask = (right_lung + left_lung) > 0
        
        # Create depth variation
        depth_base = np.zeros(target_size, dtype=np.float32)
        for i in range(h):
            for j in range(w):
                if lung_mask[i, j]:
                    dist_from_center = np.sqrt((i - h/2)**2 + (j - w/2)**2)
                    max_dist = np.sqrt((h/2)**2 + (w/2)**2)
                    depth_base[i, j] = 15.0 - 10.0 * (dist_from_center / max_dist)
        
        return lung_mask, depth_base
    
    def fit_shape_model_to_xray(self, image, attention_map, lung_mask, depth_base):
        """Fit parametric shape model to X-ray using optimization"""
        img_array = np.array(image.resize((512, 512)))
        if len(img_array.shape) == 3:
            img_gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
        else:
            img_gray = img_array.astype(np.float32) / 255.0
        
        def objective(params):
            scale, depth_offset = params
            depth_adjusted = depth_base * scale + depth_offset
            depth_adjusted = np.clip(depth_adjusted, 1.0, 25.0)
            
            MU_LUNG = 0.02
            simulated = np.exp(-MU_LUNG * depth_adjusted)
            simulated = simulated * lung_mask
            
            diff = np.abs(simulated[lung_mask] - img_gray[lung_mask])
            return np.mean(diff)
        
        result = minimize(objective, x0=[1.0, 0.0], method='Powell', bounds=[(0.5, 2.0), (-5.0, 5.0)])
        
        scale, depth_offset = result.x
        depth_optimized = depth_base * scale + depth_offset
        depth_optimized = np.clip(depth_optimized, 1.0, 25.0)
        
        return depth_optimized
    
    def reconstruct_3d_ssm(self, image, attention_map):
        """Statistical Shape Model-based 3D reconstruction"""
        try:
            lung_mask, depth_base = self.create_parametric_lung_model((512, 512))
            depth_map = self.fit_shape_model_to_xray(image, attention_map, lung_mask, depth_base)
            
            attention_resized = cv2.resize(attention_map, (512, 512))
            consolidation_mask = (attention_resized > 0.3) & lung_mask
            
            points, colors, _ = self.create_3d_point_cloud(
                image, attention_map, depth_map, consolidation_mask, (512, 512)
            )
            
            pixel_to_cm = 40.0 / 512
            volume_ml, mesh_data = self.calculate_volume_marching_cubes(
                depth_map, consolidation_mask, pixel_to_cm
            )
            
            visualization = self.visualize_3d_lung(points, colors, mesh_data)
            
            total_lung_volume_ml = np.sum(depth_map[lung_mask]) * (pixel_to_cm ** 2)
            infection_percentage_volume = (volume_ml / total_lung_volume_ml * 100) if total_lung_volume_ml > 0 else 0
            
            # Downsample point cloud
            max_points = 5000
            if len(points) > max_points:
                indices = np.random.choice(len(points), max_points, replace=False)
                points_downsampled = points[indices]
                colors_downsampled = colors[indices]
            else:
                points_downsampled = points
                colors_downsampled = colors
            
            # Serialize mesh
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
                'point_cloud': {
                    'points': points_downsampled.tolist(),
                    'colors': colors_downsampled.tolist()
                },
                'mesh': mesh_serialized
            }
        except Exception as e:
            print(f"SSM reconstruction error: {e}")
            return None

