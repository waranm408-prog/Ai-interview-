import os
from datetime import timedelta
from sqlalchemy.engine.url import URL

class Config:
    # MySQL Database Configuration
    # Format: mysql+pymysql://username:password@host:port/database_name
    
    # Get MySQL credentials from environment variables or use defaults
    MYSQL_USER = os.getenv('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
    MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
    MYSQL_PORT = os.getenv('MYSQL_PORT', '3306')
    MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'live@interview')
    
    # Build the database URI using SQLAlchemy URL object to handle special characters
    SQLALCHEMY_DATABASE_URI = URL.create(
        drivername='mysql+pymysql',
        username=MYSQL_USER,
        password=MYSQL_PASSWORD,
        host=MYSQL_HOST,
        port=int(MYSQL_PORT),
        database=MYSQL_DATABASE
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_POOL_SIZE = 10
    SQLALCHEMY_POOL_RECYCLE = 3600
    
    # JWT
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    
    # Upload folders
    UPLOAD_FOLDER = 'uploads'
    VIDEO_FOLDER = os.path.join(UPLOAD_FOLDER, 'videos')
    RESUME_FOLDER = os.path.join(UPLOAD_FOLDER, 'resumes')
    MAX_CONTENT_LENGTH = 100 * 1024 * 1024  # 100MB
    
    # OTP settings
    OTP_EXPIRY_MINUTES = 5
    
    # Email settings (configure with your SMTP)
    MAIL_SERVER = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.getenv('MAIL_PORT', 587))
    MAIL_USE_TLS = True
    MAIL_USERNAME = os.getenv('MAIL_USERNAME')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD')
    
    # SMS settings (configure with your provider)
    SMS_API_KEY = os.getenv('SMS_API_KEY')
    SMS_API_URL = os.getenv('SMS_API_URL')
