"""
Comprehensive server startup script with error checking
"""

import sys
import os

# Suppress TensorFlow warnings FIRST before any imports
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

import warnings
warnings.filterwarnings('ignore', category=DeprecationWarning)
warnings.filterwarnings('ignore', category=FutureWarning)
warnings.filterwarnings('ignore', category=UserWarning)

print("=" * 70)
print("AI-Interview Performance Analyzer - Server Startup")
print("=" * 70)

# Step 1: Check Python version
print("\n[1/8] Checking Python version...")
if sys.version_info < (3, 8):
    print(f"❌ Python 3.8+ required. You have {sys.version}")
    sys.exit(1)
print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}")

# Step 2: Check required packages
print("\n[2/8] Checking required packages...")
required_packages = [
    'flask',
    'flask_cors',
    'flask_jwt_extended',
    'flask_bcrypt',
    'flask_sqlalchemy',
    'pymysql',
    'dotenv',
    'cv2',
    'tensorflow',
    'deepface'
]

missing_packages = []
for package in required_packages:
    try:
        if package == 'dotenv':
            __import__('dotenv')
        elif package == 'cv2':
            __import__('cv2')
        else:
            __import__(package)
        print(f"  ✓ {package}")
    except ImportError:
        print(f"  ✗ {package} - MISSING")
        missing_packages.append(package)

if missing_packages:
    print(f"\n❌ Missing packages: {', '.join(missing_packages)}")
    print("💡 Run: pip install -r requirements.txt")
    sys.exit(1)

# Step 3: Check environment file
print("\n[3/8] Checking environment configuration...")
if not os.path.exists('.env'):
    print("❌ .env file not found")
    print("💡 Copy .env.example to .env and configure it")
    sys.exit(1)
print("✅ .env file found")

# Step 4: Load configuration
print("\n[4/8] Loading configuration...")
try:
    from dotenv import load_dotenv
    load_dotenv()
    from config import Config
    print(f"✅ Configuration loaded")
    print(f"  Database: {Config.MYSQL_DATABASE}")
    print(f"  Host: {Config.MYSQL_HOST}:{Config.MYSQL_PORT}")
except Exception as e:
    print(f"❌ Configuration error: {e}")
    sys.exit(1)

# Step 5: Test database connection
print("\n[5/8] Testing database connection...")
try:
    import pymysql
    connection = pymysql.connect(
        host=Config.MYSQL_HOST,
        port=int(Config.MYSQL_PORT),
        user=Config.MYSQL_USER,
        password=Config.MYSQL_PASSWORD,
        database=Config.MYSQL_DATABASE
    )
    connection.close()
    print("✅ Database connection successful")
except Exception as e:
    print(f"❌ Database connection failed: {e}")
    print("💡 Make sure MySQL is running and credentials are correct")
    print("💡 Run: python create_database.py")
    sys.exit(1)

# Step 6: Check upload directories
print("\n[6/8] Checking upload directories...")
os.makedirs('uploads/videos', exist_ok=True)
os.makedirs('uploads/resumes', exist_ok=True)
print("✅ Upload directories ready")

# Step 7: Initialize Flask app
print("\n[7/8] Initializing Flask application...")
try:
    from flask import Flask
    from flask_cors import CORS
    from flask_jwt_extended import JWTManager
    from flask_bcrypt import Bcrypt
    from models import db
    
    app = Flask(__name__)
    app.config.from_object(Config)
    
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    jwt = JWTManager(app)
    bcrypt = Bcrypt(app)
    
    print("✅ Flask application initialized")
except Exception as e:
    print(f"❌ Flask initialization failed: {e}")
    sys.exit(1)

# Step 8: Register blueprints
print("\n[8/8] Registering API routes...")
try:
    from routes.auth import auth_bp
    from routes.aptitude import aptitude_bp
    from routes.interview import interview_bp
    from routes.ats import ats_bp
    from routes.result import result_bp
    from routes.admin import admin_bp
    from routes.admin_data import admin_data_bp
    from routes.admin_dashboard import admin_dashboard_bp
    from routes.admin_table import admin_table_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(aptitude_bp, url_prefix='/api/aptitude')
    app.register_blueprint(interview_bp, url_prefix='/api/interview')
    app.register_blueprint(ats_bp, url_prefix='/api/ats')
    app.register_blueprint(result_bp, url_prefix='/api/result')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(admin_data_bp, url_prefix='/api/admin-data')
    app.register_blueprint(admin_dashboard_bp, url_prefix='/api/admin-dashboard')
    app.register_blueprint(admin_table_bp, url_prefix='/api/admin-table')
    
    print("✅ All routes registered")
except Exception as e:
    print(f"❌ Route registration failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# Create database tables
print("\n" + "=" * 70)
print("Creating database tables...")
print("=" * 70)
try:
    with app.app_context():
        db.create_all()
        print("✅ Database tables created successfully!")
except Exception as e:
    print(f"⚠️  Database table creation warning: {e}")
    print("💡 Tables may already exist, continuing...")

# Start server
print("\n" + "=" * 70)
print("🚀 Starting Flask Development Server")
print("=" * 70)
print(f"Server running at: http://localhost:5000")
print(f"API Documentation: http://localhost:5000/")
print(f"Health Check: http://localhost:5000/health")
print("\nPress CTRL+C to stop the server")
print("=" * 70 + "\n")

if __name__ == '__main__':
    try:
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped by user")
    except Exception as e:
        print(f"\n❌ Server error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
