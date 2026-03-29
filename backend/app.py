import os
import sys

# Load environment variables first
from dotenv import load_dotenv
load_dotenv()

# Suppress TensorFlow warnings before any TF imports
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
os.environ['TF_FORCE_GPU_ALLOW_GROWTH'] = 'true'

import warnings
warnings.filterwarnings('ignore', category=DeprecationWarning)
warnings.filterwarnings('ignore', category=FutureWarning)
warnings.filterwarnings('ignore', category=UserWarning)

# Suppress TensorFlow logging
import logging
logging.getLogger('tensorflow').setLevel(logging.ERROR)
logging.getLogger('tensorflow').disabled = True

# Suppress absl logging (used by TensorFlow)
try:
    import absl.logging
    absl.logging.set_verbosity(absl.logging.ERROR)
    absl.logging.set_stderrthreshold(absl.logging.ERROR)
except ImportError:
    pass

from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from config import Config  # MySQL database configuration
from models import db
from routes.auth import auth_bp
from routes.aptitude import aptitude_bp
from routes.interview import interview_bp
from routes.ats import ats_bp
from routes.result import result_bp
from routes.admin_unified import admin_unified_bp

# Create Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Debug: Print JWT configuration
print(f"🔐 JWT Configuration:")
print(f"   JWT_SECRET_KEY: {app.config.get('JWT_SECRET_KEY', 'NOT SET')[:20]}...")
print(f"   JWT_ACCESS_TOKEN_EXPIRES: {app.config.get('JWT_ACCESS_TOKEN_EXPIRES')}")

# Create upload directories
os.makedirs('uploads/videos', exist_ok=True)
os.makedirs('uploads/resumes', exist_ok=True)

# Initialize extensions
CORS(app, resources={r"/api/*": {"origins": "*"}})
db.init_app(app)
jwt = JWTManager(app)
bcrypt = Bcrypt(app)

# JWT error handlers
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return jsonify({
        'error': 'Token has expired',
        'message': 'Please log in again'
    }), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    return jsonify({
        'error': 'Invalid token',
        'message': 'Please log in again'
    }), 422

@jwt.unauthorized_loader
def missing_token_callback(error):
    return jsonify({
        'error': 'Authorization required',
        'message': 'Please log in to access this resource'
    }), 401

# Register blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(aptitude_bp, url_prefix='/api/aptitude')
app.register_blueprint(interview_bp, url_prefix='/api/interview')
app.register_blueprint(ats_bp, url_prefix='/api/ats')
app.register_blueprint(result_bp, url_prefix='/api/result')
app.register_blueprint(admin_unified_bp, url_prefix='/api/admin')

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Resource not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(Exception)
def handle_exception(error):
    return jsonify({'error': str(error)}), 500

# Routes
@app.route('/')
def index():
    return jsonify({
        'message': 'AI-Interview Performance Analyzer API',
        'status': 'running',
        'version': '1.0.0'
    })

@app.route('/health')
def health():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    with app.app_context():
        try:
            db.create_all()
            print("✅ Database tables created successfully!")
        except Exception as e:
            print(f"❌ Database error: {e}")
    
    print("🚀 Starting Flask server on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
