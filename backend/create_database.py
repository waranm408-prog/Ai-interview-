"""
Create MySQL database with special characters in name
"""

import pymysql
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def create_database():
    """Create the database if it doesn't exist"""
    
    db_name = os.getenv('MYSQL_DATABASE', 'live_interview')
    
    print(f"Creating database: {db_name}")
    
    try:
        # Connect without specifying database
        connection = pymysql.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            port=int(os.getenv('MYSQL_PORT', '3306')),
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', '')
        )
        
        with connection.cursor() as cursor:
            # Check if database exists
            cursor.execute("SHOW DATABASES LIKE %s", (db_name,))
            result = cursor.fetchone()
            
            if result:
                print(f"✅ Database `{db_name}` already exists!")
            else:
                # Create database with backticks to handle special characters
                cursor.execute(f"CREATE DATABASE `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
                print(f"✅ Database `{db_name}` created successfully!")
        
        connection.commit()
        connection.close()
        
        # Test connection to the new database
        print(f"\nTesting connection to `{db_name}`...")
        test_connection = pymysql.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            port=int(os.getenv('MYSQL_PORT', '3306')),
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', ''),
            database=db_name
        )
        print(f"✅ Successfully connected to database `{db_name}`!")
        test_connection.close()
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False
    
    return True

if __name__ == '__main__':
    print("=" * 60)
    print("MySQL Database Creation")
    print("=" * 60)
    create_database()
