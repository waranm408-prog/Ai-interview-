"""
Create an admin user for testing
"""
from app import app, db
from models import User
from flask_bcrypt import Bcrypt

bcrypt = Bcrypt()

def create_admin():
    with app.app_context():
        # Check if admin exists
        admin = User.query.filter_by(email='admin@example.com').first()
        
        if admin:
            print("⚠️  Admin user already exists")
            print(f"   Email: {admin.email}")
            print(f"   Name: {admin.name}")
            print(f"   Role: {admin.role}")
            
            # Update password
            print("\n🔄 Updating admin password...")
            admin.password = bcrypt.generate_password_hash('AdminPass123!').decode('utf-8')
            db.session.commit()
            print("✅ Admin password updated to: AdminPass123!")
        else:
            print("📝 Creating new admin user...")
            admin = User(
                name='Admin User',
                email='admin@example.com',
                password=bcrypt.generate_password_hash('AdminPass123!').decode('utf-8'),
                role='admin',
                phone='+1234567899'
            )
            db.session.add(admin)
            db.session.commit()
            print("✅ Admin user created successfully!")
            print(f"   Email: admin@example.com")
            print(f"   Password: AdminPass123!")
            print(f"   Role: admin")
        
        print("\n🎉 You can now login with:")
        print("   Email: admin@example.com")
        print("   Password: AdminPass123!")

if __name__ == '__main__':
    create_admin()
