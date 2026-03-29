#!/usr/bin/env python3
"""
Add Additional Admin User
Allows creating multiple admin users with custom credentials
"""

from app import app, db
from models import User
from flask_bcrypt import Bcrypt
import sys

bcrypt = Bcrypt()

def add_admin_user(name, email, password, phone=None):
    """Add a new admin user"""
    with app.app_context():
        # Check if user already exists
        existing_user = User.query.filter_by(email=email).first()
        
        if existing_user:
            print(f"⚠️  User with email '{email}' already exists")
            print(f"   Name: {existing_user.name}")
            print(f"   Role: {existing_user.role}")
            
            # Ask if want to update to admin
            response = input(f"\nUpdate this user to admin role? (y/n): ")
            if response.lower() == 'y':
                existing_user.role = 'admin'
                existing_user.password = bcrypt.generate_password_hash(password).decode('utf-8')
                db.session.commit()
                print(f"✅ User updated to admin role")
                print(f"   Email: {email}")
                print(f"   Password: {password}")
                return True
            else:
                print("❌ Operation cancelled")
                return False
        
        # Create new admin user
        print(f"📝 Creating new admin user...")
        admin = User(
            name=name,
            email=email,
            password=bcrypt.generate_password_hash(password).decode('utf-8'),
            role='admin',
            phone=phone
        )
        
        db.session.add(admin)
        db.session.commit()
        
        print(f"✅ Admin user created successfully!")
        print(f"   User ID: {admin.user_id}")
        print(f"   Name: {admin.name}")
        print(f"   Email: {admin.email}")
        print(f"   Role: {admin.role}")
        print(f"   Phone: {admin.phone or 'Not provided'}")
        
        return True

def interactive_mode():
    """Interactive mode to add admin user"""
    print("="*60)
    print("ADD NEW ADMIN USER")
    print("="*60)
    
    print("\nEnter admin user details:")
    name = input("Name: ").strip()
    email = input("Email: ").strip()
    password = input("Password: ").strip()
    phone = input("Phone (optional, press Enter to skip): ").strip()
    
    if not name or not email or not password:
        print("❌ Name, email, and password are required!")
        return False
    
    phone = phone if phone else None
    
    print(f"\n" + "="*60)
    print("CONFIRM DETAILS")
    print("="*60)
    print(f"Name: {name}")
    print(f"Email: {email}")
    print(f"Password: {password}")
    print(f"Phone: {phone or 'Not provided'}")
    print(f"Role: admin")
    
    confirm = input(f"\nCreate this admin user? (y/n): ")
    if confirm.lower() == 'y':
        return add_admin_user(name, email, password, phone)
    else:
        print("❌ Operation cancelled")
        return False

def list_admin_users():
    """List all admin users"""
    with app.app_context():
        admins = User.query.filter_by(role='admin').all()
        
        print("="*60)
        print(f"ADMIN USERS ({len(admins)} found)")
        print("="*60)
        
        if admins:
            for admin in admins:
                print(f"\nUser ID: {admin.user_id}")
                print(f"  Name: {admin.name}")
                print(f"  Email: {admin.email}")
                print(f"  Phone: {admin.phone or 'Not provided'}")
                print(f"  Created: {admin.created_at}")
        else:
            print("\nNo admin users found")

def quick_add_predefined():
    """Quick add predefined admin users"""
    print("="*60)
    print("QUICK ADD PREDEFINED ADMIN USERS")
    print("="*60)
    
    predefined_admins = [
        {
            'name': 'Super Admin',
            'email': 'superadmin@example.com',
            'password': 'SuperAdmin123!',
            'phone': '+1234567891'
        },
        {
            'name': 'Admin Manager',
            'email': 'manager@example.com',
            'password': 'Manager123!',
            'phone': '+1234567892'
        },
        {
            'name': 'System Admin',
            'email': 'sysadmin@example.com',
            'password': 'SysAdmin123!',
            'phone': '+1234567893'
        }
    ]
    
    print("\nAvailable predefined admin users:")
    for i, admin in enumerate(predefined_admins, 1):
        print(f"\n{i}. {admin['name']}")
        print(f"   Email: {admin['email']}")
        print(f"   Password: {admin['password']}")
    
    print(f"\n0. Add all")
    print(f"q. Cancel")
    
    choice = input("\nSelect option: ").strip()
    
    if choice == 'q':
        print("❌ Operation cancelled")
        return
    
    if choice == '0':
        # Add all
        for admin in predefined_admins:
            print(f"\n" + "-"*60)
            add_admin_user(admin['name'], admin['email'], admin['password'], admin['phone'])
    elif choice.isdigit() and 1 <= int(choice) <= len(predefined_admins):
        # Add selected
        admin = predefined_admins[int(choice) - 1]
        add_admin_user(admin['name'], admin['email'], admin['password'], admin['phone'])
    else:
        print("❌ Invalid choice")

def main():
    print("\n" + "="*60)
    print("ADMIN USER MANAGEMENT")
    print("="*60)
    
    print("\nOptions:")
    print("1. Add admin user (interactive)")
    print("2. Quick add predefined admin users")
    print("3. List all admin users")
    print("4. Exit")
    
    choice = input("\nSelect option (1-4): ").strip()
    
    if choice == '1':
        interactive_mode()
    elif choice == '2':
        quick_add_predefined()
    elif choice == '3':
        list_admin_users()
    elif choice == '4':
        print("👋 Goodbye!")
        return
    else:
        print("❌ Invalid choice")
        return
    
    # Show all admins after operation
    print("\n")
    list_admin_users()
    
    print("\n" + "="*60)
    print("✅ OPERATION COMPLETE")
    print("="*60)

if __name__ == '__main__':
    if len(sys.argv) > 1:
        # Command line mode
        if sys.argv[1] == 'list':
            list_admin_users()
        elif sys.argv[1] == 'quick':
            quick_add_predefined()
        else:
            print("Usage:")
            print("  python add_admin_user.py          - Interactive mode")
            print("  python add_admin_user.py list     - List all admin users")
            print("  python add_admin_user.py quick    - Quick add predefined admins")
    else:
        # Interactive mode
        main()
