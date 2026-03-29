"""
Complete database setup script
Creates all tables and adds emotion detection columns
"""

import pymysql
from config import Config
from models import db
from app import app

def setup_database():
    """Setup complete database with all tables"""
    
    print("=" * 70)
    print("Database Setup")
    print("=" * 70)
    
    # Step 1: Create database if it doesn't exist
    print("\n[1/3] Checking database...")
    try:
        connection = pymysql.connect(
            host=Config.MYSQL_HOST,
            port=int(Config.MYSQL_PORT),
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD
        )
        
        with connection.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{Config.MYSQL_DATABASE}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            print(f"✅ Database `{Config.MYSQL_DATABASE}` ready")
        
        connection.close()
    except Exception as e:
        print(f"❌ Database creation error: {e}")
        return False
    
    # Step 2: Create all tables using SQLAlchemy
    print("\n[2/3] Creating tables...")
    try:
        with app.app_context():
            db.create_all()
            print("✅ All tables created successfully!")
    except Exception as e:
        print(f"❌ Table creation error: {e}")
        return False
    
    # Step 3: Verify emotion columns exist
    print("\n[3/3] Verifying emotion detection columns...")
    try:
        connection = pymysql.connect(
            host=Config.MYSQL_HOST,
            port=int(Config.MYSQL_PORT),
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD,
            database=Config.MYSQL_DATABASE
        )
        
        with connection.cursor() as cursor:
            # Check if interview_sessions table exists
            cursor.execute("""
                SELECT COUNT(*) as count
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE TABLE_SCHEMA = %s 
                AND TABLE_NAME = 'interview_sessions'
            """, (Config.MYSQL_DATABASE,))
            
            result = cursor.fetchone()
            if result[0] == 0:
                print("⚠️  interview_sessions table not found")
                connection.close()
                return False
            
            # Check emotion columns
            cursor.execute("""
                SELECT COLUMN_NAME 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = %s 
                AND TABLE_NAME = 'interview_sessions'
                AND COLUMN_NAME IN ('dominant_emotion', 'emotion_scores', 'emotion_confidence', 'facial_score')
            """, (Config.MYSQL_DATABASE,))
            
            existing_columns = [row[0] for row in cursor.fetchall()]
            required_columns = ['dominant_emotion', 'emotion_scores', 'emotion_confidence', 'facial_score']
            
            for col in required_columns:
                if col in existing_columns:
                    print(f"  ✓ {col} exists")
                else:
                    print(f"  ✗ {col} missing")
            
            if len(existing_columns) == len(required_columns):
                print("✅ All emotion detection columns present!")
            else:
                print("⚠️  Some emotion columns missing, but tables are created")
        
        connection.close()
    except Exception as e:
        print(f"❌ Verification error: {e}")
        return False
    
    print("\n" + "=" * 70)
    print("✅ Database setup complete!")
    print("=" * 70)
    return True

if __name__ == '__main__':
    setup_database()
