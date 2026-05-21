# ==============================================================================
# utils.py - Utility Functions
# ==============================================================================
import io
import base64
import numpy as np
from PIL import Image
from tkinter import Tk, filedialog

def numpy_to_base64(img_array):
    """Convert numpy array to base64 string for frontend"""
    # Ensure array is in correct format
    if img_array.dtype != np.uint8:
        img_array = (img_array * 255).astype(np.uint8)
   
    # Convert to PIL Image
    if len(img_array.shape) == 2: # Grayscale
        img = Image.fromarray(img_array, mode='L')
    else: # RGB
        img = Image.fromarray(img_array, mode='RGB')
   
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    return f"data:image/png;base64,{img_str}"

def open_file_dialog():
    """File dialog for X-ray selection"""
    root = Tk()
    root.withdraw()
    root.attributes('-topmost', True)
    file_path = filedialog.askopenfilename(
        title="Select Chest X-ray Image",
        filetypes=[
            ("All Image Files", "*.jpg *.jpeg *.png *.bmp *.dicom *.dcm"),
            ("JPEG files", "*.jpg *.jpeg"),
            ("PNG files", "*.png"),
            ("All files", "*.*")
        ]
    )
    root.destroy()
    return file_path

