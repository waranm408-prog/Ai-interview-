"""
Debug JWT Token Flow
Tests token generation and validation
"""
import requests
import json
import jwt
from datetime import datetime

BASE_URL = "http://localhost:5000/api"

def decode_token(token):
    """Decode JWT token without verification to inspect contents"""
    try:
        # Decode without verification to see contents
        decoded = jwt.decode(token, options={"verify_signature": False})
        return decoded
    except Exception as e:
        return {"error": str(e)}

def test_jwt_flow():
    print("=" * 70)
    print("🔍 JWT TOKEN DEBUG")
    print("=" * 70)
    
    # Step 1: Login
    print("\n1️⃣ Logging in...")
    login_data = {
        "email": "admin@example.com",
        "password": "admin123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        print(f"   Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"   ❌ Login failed: {response.text}")
            return
        
        data = response.json()
        print(f"   ✅ Login successful!")
        print(f"\n   Response keys: {list(data.keys())}")
        
        # Check for token in response
        token = data.get('token') or data.get('access_token')
        
        if not token:
            print(f"   ❌ No token in response!")
            print(f"   Response: {json.dumps(data, indent=2)}")
            return
        
        print(f"   ✅ Token found: {token[:50]}...")
        
        # Decode token to inspect
        print(f"\n2️⃣ Decoding token...")
        decoded = decode_token(token)
        print(f"   Token contents:")
        print(f"   {json.dumps(decoded, indent=2, default=str)}")
        
        # Check expiration
        if 'exp' in decoded:
            exp_time = datetime.fromtimestamp(decoded['exp'])
            now = datetime.now()
            print(f"\n   Expiration: {exp_time}")
            print(f"   Current time: {now}")
            print(f"   Valid for: {exp_time - now}")
        
        # Test with token
        print(f"\n3️⃣ Testing API call with token...")
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        response = requests.get(f"{BASE_URL}/admin/dashboard/analytics", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            print(f"   ✅ Token works!")
            result = response.json()
            print(f"   Response: {json.dumps(result, indent=2)}")
        else:
            print(f"   ❌ Token rejected!")
            print(f"   Response: {response.text}")
            
            # Additional debugging
            print(f"\n4️⃣ Debugging token rejection...")
            print(f"   Token length: {len(token)}")
            print(f"   Token parts: {len(token.split('.'))}")
            print(f"   Authorization header: Bearer {token[:30]}...")
            
            # Try to get profile (simpler endpoint)
            print(f"\n5️⃣ Testing /auth/profile endpoint...")
            response = requests.get(f"{BASE_URL}/auth/profile", headers=headers)
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                print(f"   ✅ Profile endpoint works!")
                print(f"   Token is valid for auth routes")
                print(f"   Issue might be in admin route validation")
            else:
                print(f"   ❌ Profile endpoint also fails!")
                print(f"   Response: {response.text}")
                print(f"   Token is invalid or JWT config mismatch")
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Cannot connect to server!")
        print("   Make sure Flask server is running on http://localhost:5000")
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
    
    print("\n" + "=" * 70)

if __name__ == "__main__":
    test_jwt_flow()
