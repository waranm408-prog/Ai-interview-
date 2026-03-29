"""
Initialize MySQL Database for Live Interview System
This script creates all tables in the MySQL database
"""

import pymysql
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# MySQL Configuration
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_PORT = int(os.getenv('MYSQL_PORT', '3306'))
MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'live@interview')

print("=" * 60)
print("MySQL Database Initialization")
print("=" * 60)
print(f"\nConfiguration:")
print(f"  Host: {MYSQL_HOST}")
print(f"  Port: {MYSQL_PORT}")
print(f"  User: {MYSQL_USER}")
print(f"  Database: {MYSQL_DATABASE}")
print()

try:
    # Connect to MySQL server (without database)
    print("1. Connecting to MySQL server...")
    connection = pymysql.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        charset='utf8mb4',
        cursorclass=pymysql.cursors.DictCursor
    )
    print("✓ Connected to MySQL server")
    
    with connection.cursor() as cursor:
        # Create database if it doesn't exist
        print(f"\n2. Creating database '{MYSQL_DATABASE}'...")
        # Use backticks for database name with special characters
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{MYSQL_DATABASE}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        print(f"✓ Database '{MYSQL_DATABASE}' ready")
        
        # Select the database
        cursor.execute(f"USE `{MYSQL_DATABASE}`")
        
        # Check existing tables
        print("\n3. Checking existing tables...")
        cursor.execute("SHOW TABLES")
        existing_tables = cursor.fetchall()
        
        if existing_tables:
            print(f"✓ Found {len(existing_tables)} existing tables:")
            for table in existing_tables:
                table_name = list(table.values())[0]
                print(f"  - {table_name}")
        else:
            print("  No existing tables found")
    
    connection.commit()
    connection.close()
    
    # Now use Flask-SQLAlchemy to create tables
    print("\n4. Creating tables using Flask-SQLAlchemy...")
    from app import app, db
    
    with app.app_context():
        # Create all tables
        db.create_all()
        print("✓ All tables created successfully!")
        
        # List all tables
        from sqlalchemy import inspect
        inspector = inspect(db.engine)
        tables = inspector.get_table_names()
        
        print(f"\n5. Database tables ({len(tables)}):")
        for table in tables:
            print(f"  - {table}")
    
    print("\n" + "=" * 60)
    print("✓ MySQL Database Initialization Complete!")
    print("=" * 60)
    print("\nYou can now:")
    print("1. Run 'python create_admin_user.py' to create an admin user")
    print("2. Run 'python add_aptitude_questions.py' to add questions")
    print("3. Start the server with 'python app.py'")
    
except pymysql.Error as e:
    print(f"\n✗ MySQL Error: {e}")
    print("\nTroubleshooting:")
    print("1. Make sure MySQL server is running")
    print("2. Check your credentials in .env file")
    print("3. Verify the user has permission to create databases")
    print("4. If database name has special characters, ensure MySQL supports it")
    
except Exception as e:
    print(f"\n✗ Error: {e}")
    import traceback
    traceback.print_exc()
