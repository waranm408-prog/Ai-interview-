"""
Test JWT Configuration
Verifies that JWT secret key is loaded correctly
"""
import os
from dotenv import load_dotenv

print("=" * 70)
print("🔍 JWT CONFIGURATION TEST")
print("=" * 70)

# Test 1: Load .env
print("\n1️⃣ Loading .env file...")
load_dotenv()
print("   ✅ .env loaded")

# Test 2: Check JWT_SECRET_KEY
print("\n2️⃣ Checking JWT_SECRET_KEY...")
jwt_secret = os.getenv('JWT_SECRET_KEY')
if jwt_secret:
    print(f"   ✅ JWT_SECRET_KEY found: {jwt_secret[:20]}...")
    print(f"   Length: {len(jwt_secret)} characters")
else:
    print("   ❌ JWT_SECRET_KEY not found!")

# Test 3: Load Config class
print("\n3️⃣ Loading Config class...")
try:
    from config import Config
    print("   ✅ Config loaded")
    print(f"   JWT_SECRET_KEY in Config: {Config.JWT_SECRET_KEY[:20]}...")
    print(f"   JWT_ACCESS_TOKEN_EXPIRES: {Config.JWT_ACCESS_TOKEN_EXPIRES}")
except Exception as e:
    print(f"   ❌ Error loading Config: {e}")

# Test 4: Create Flask app and check config
print("\n4️⃣ Creating Flask app...")
try:
    from flask import Flask
    from config import Config
    
    app = Flask(__name__)
    app.config.from_object(Config)
    
    print("   ✅ Flask app created")
    print(f"   JWT_SECRET_KEY in app.config: {app.config.get('JWT_SECRET_KEY', 'NOT SET')[:20]}...")
    print(f"   JWT_ACCESS_TOKEN_EXPIRES: {app.config.get('JWT_ACCESS_TOKEN_EXPIRES')}")
except Exception as e:
    print(f"   ❌ Error creating Flask app: {e}")

# Test 5: Initialize JWT Manager
print("\n5️⃣ Initializing JWT Manager...")
try:
    from flask_jwt_extended import JWTManager, create_access_token
    
    jwt = JWTManager(app)
    print("   ✅ JWT Manager initialized")
    
    # Try to create a token
    print("\n6️⃣ Creating test token...")
    test_token = create_access_token(identity=1)
    print(f"   ✅ Token created successfully!")
    print(f"   Token length: {len(test_token)}")
    print(f"   Token preview: {test_token[:50]}...")
    
    # Try to decode it
    print("\n7️⃣ Decoding test token...")
    import jwt as pyjwt
    decoded = pyjwt.decode(test_token, options={"verify_signature": False})
    print(f"   ✅ Token decoded successfully!")
    print(f"   Token contents: {decoded}")
    
except Exception as e:
    print(f"   ❌ Error with JWT: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "=" * 70)
print("🏁 TEST COMPLETE")
print("=" * 70)
