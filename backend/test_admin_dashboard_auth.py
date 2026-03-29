"""
Test Admin Dashboard Authentication
This script tests the JWT authentication flow for admin dashboard routes
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_admin_dashboard_auth():
    print("=" * 60)
    print("🔐 TESTING ADMIN DASHBOARD AUTHENTICATION")
    print("=" * 60)
    
    # Step 1: Login as admin
    print("\n1️⃣ Logging in as admin...")
    login_data = {
        "email": "admin@example.com",
        "password": "admin123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            user = data.get('user', {})
            
            print(f"   ✅ Login successful!")
            print(f"   User: {user.get('name')} ({user.get('email')})")
            print(f"   Role: {user.get('role')}")
            print(f"   Token: {token[:50]}..." if token else "   ❌ No token received")
            
            if not token:
                print("\n❌ FAILED: No token in response")
                return
            
            # Step 2: Test analytics endpoint
            print("\n2️⃣ Testing /api/admin-dashboard/analytics...")
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(f"{BASE_URL}/admin-dashboard/analytics", headers=headers)
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                print(f"   ✅ Analytics endpoint working!")
                data = response.json()
                print(f"   Data: {json.dumps(data, indent=2)}")
            else:
                print(f"   ❌ Analytics endpoint failed!")
                print(f"   Response: {response.text}")
            
            # Step 3: Test all-data endpoint
            print("\n3️⃣ Testing /api/admin-dashboard/all-data...")
            response = requests.get(f"{BASE_URL}/admin-dashboard/all-data", headers=headers)
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                print(f"   ✅ All-data endpoint working!")
                data = response.json()
                print(f"   Total records: {data.get('total', 0)}")
            else:
                print(f"   ❌ All-data endpoint failed!")
                print(f"   Response: {response.text}")
            
            # Step 4: Test without token
            print("\n4️⃣ Testing without token (should fail)...")
            response = requests.get(f"{BASE_URL}/admin-dashboard/analytics")
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 401:
                print(f"   ✅ Correctly rejected (401 Unauthorized)")
            else:
                print(f"   ⚠️ Unexpected status: {response.status_code}")
            
            # Step 5: Test with invalid token
            print("\n5️⃣ Testing with invalid token (should fail)...")
            bad_headers = {
                "Authorization": "Bearer invalid_token_here",
                "Content-Type": "application/json"
            }
            response = requests.get(f"{BASE_URL}/admin-dashboard/analytics", headers=bad_headers)
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 422 or response.status_code == 401:
                print(f"   ✅ Correctly rejected ({response.status_code})")
            else:
                print(f"   ⚠️ Unexpected status: {response.status_code}")
            
        else:
            print(f"   ❌ Login failed!")
            print(f"   Response: {response.text}")
    
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Cannot connect to server!")
        print("   Make sure the Flask server is running on http://localhost:5000")
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")
    
    print("\n" + "=" * 60)
    print("🏁 TEST COMPLETE")
    print("=" * 60)

if __name__ == "__main__":
    test_admin_dashboard_auth()
