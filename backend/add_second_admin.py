#!/usr/bin/env python3
"""
Add Second Admin User - Non-interactive
"""

from app import app, db
from models import User
from flask_bcrypt import Bcrypt

bcrypt = Bcrypt()

def add_second_admin():
    """Add a second admin user"""
    with app.app_context():
        # Second admin details
        admin_data = {
            'name': 'Super Admin',
            'email': 'superadmin@example.com',
            'password': 'SuperAdmin123!',
            'phone': '+1234567891'
        }
        
        print("="*60)
        print("ADDING SECOND ADMIN USER")
        print("="*60)
        
        # Check if user already exists
        existing = User.query.filter_by(email=admin_data['email']).first()
        
        if existing:
            print(f"\n⚠️  User already exists:")
            print(f"   Name: {existing.name}")
            print(f"   Email: {existing.email}")
            print(f"   Role: {existing.role}")
            
            if existing.role != 'admin':
                print(f"\n🔄 Updating role to admin...")
                existing.role = 'admin'
                existing.password = bcrypt.generate_password_hash(admin_data['password']).decode('utf-8')
                db.session.commit()
                print(f"✅ User updated to admin")
            else:
                print(f"\n✅ User is already an admin")
                print(f"\n🔄 Updating password...")
                existing.password = bcrypt.generate_password_hash(admin_data['password']).decode('utf-8')
                db.session.commit()
                print(f"✅ Password updated")
        else:
            print(f"\n📝 Creating new admin user...")
            admin = User(
                name=admin_data['name'],
                email=admin_data['email'],
                password=bcrypt.generate_password_hash(admin_data['password']).decode('utf-8'),
                role='admin',
                phone=admin_data['phone']
            )
            
            db.session.add(admin)
            db.session.commit()
            
            print(f"✅ Admin user created successfully!")
            print(f"   User ID: {admin.user_id}")
        
        print(f"\n" + "="*60)
        print("ADMIN CREDENTIALS")
        print("="*60)
        print(f"Name: {admin_data['name']}")
        print(f"Email: {admin_data['email']}")
        print(f"Password: {admin_data['password']}")
        print(f"Phone: {admin_data['phone']}")
        
        # List all admins
        print(f"\n" + "="*60)
        print("ALL ADMIN USERS")
        print("="*60)
        
        admins = User.query.filter_by(role='admin').all()
        for i, admin in enumerate(admins, 1):
            print(f"\n{i}. {admin.name}")
            print(f"   Email: {admin.email}")
            print(f"   User ID: {admin.user_id}")
            print(f"   Created: {admin.created_at}")
        
        print(f"\n✅ Total admin users: {len(admins)}")

if __name__ == '__main__':
    add_second_admin()
