# ============================================================================
# server.py - Flask Backend for Pneumonia Detection (Modular Version)
# ============================================================================
from flask import Flask, send_from_directory
from flask_cors import CORS
import traceback
import os

# Import detector and routes
from v5 import AdvancedPneumoniaDetector
from routes import register_routes

# ----------------------------------------------------------------------------
# SETUP FLASK APP
# ----------------------------------------------------------------------------
app = Flask(__name__)
CORS(app)
app.config['JSONIFY_PRETTYPRINT_REGULAR'] = False  # Compact JSON

# Serve static files from data directory
@app.route('/data/<path:filename>')
def serve_data_file(filename):
    """Serve files from the data directory"""
    data_dir = os.path.join(os.getcwd(), 'data')
    return send_from_directory(data_dir, filename)

# ----------------------------------------------------------------------------
# INITIALIZE MODEL
# ----------------------------------------------------------------------------
print("------------------------------------------------")
print("Initializing Server & Loading Research-Grade Models...")
try:
    detector = AdvancedPneumoniaDetector()
    detector.load_models()
    print("✅ Models loaded successfully! (5-model ensemble)")
except Exception as e:
    print(f"❌ Error loading models: {e}")
    traceback.print_exc()
print("------------------------------------------------")

# ----------------------------------------------------------------------------
# REGISTER ROUTES
# ----------------------------------------------------------------------------
register_routes(app, detector)

if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)