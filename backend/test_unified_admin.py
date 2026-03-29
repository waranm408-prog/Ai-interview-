"""
Test Unified Admin API
Tests the new consolidated admin routes that use the main user database
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_unified_admin():
    print("=" * 70)
    print("🔐 TESTING UNIFIED ADMIN API")
    print("=" * 70)
    
    # Step 1: Login as admin
    print("\n1️⃣ Logging in as admin...")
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
        token = data.get('access_token') or data.get('token')  # Handle both key names
        user = data.get('user', {})
        
        print(f"   ✅ Login successful!")
        print(f"   User: {user.get('name')} ({user.get('email')})")
        print(f"   Role: {user.get('role')}")
        
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        # Step 2: Test analytics endpoint
        print("\n2️⃣ Testing /api/admin/dashboard/analytics...")
        response = requests.get(f"{BASE_URL}/admin/dashboard/analytics", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            print(f"   ✅ Analytics endpoint working!")
            data = response.json()
            analytics = data.get('analytics', {})
            print(f"   Total Users: {analytics.get('total_users')}")
            print(f"   Total Tests: {analytics.get('total_tests')}")
            print(f"   Total Interviews: {analytics.get('total_interviews')}")
            print(f"   Total ATS Reports: {analytics.get('total_ats_reports')}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        # Step 3: Test all-data endpoint
        print("\n3️⃣ Testing /api/admin/dashboard/all-data...")
        response = requests.get(f"{BASE_URL}/admin/dashboard/all-data", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            print(f"   ✅ All-data endpoint working!")
            data = response.json()
            print(f"   Total Records: {data.get('total')}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        # Step 4: Test users endpoint
        print("\n4️⃣ Testing /api/admin/users...")
        response = requests.get(f"{BASE_URL}/admin/users", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            users = response.json()
            print(f"   ✅ Users endpoint working!")
            print(f"   Total Users: {len(users)}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        # Step 5: Test questions endpoint
        print("\n5️⃣ Testing /api/admin/questions...")
        response = requests.get(f"{BASE_URL}/admin/questions", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            questions = response.json()
            print(f"   ✅ Questions endpoint working!")
            print(f"   Total Questions: {len(questions)}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        # Step 6: Test interviews endpoint
        print("\n6️⃣ Testing /api/admin/interviews...")
        response = requests.get(f"{BASE_URL}/admin/interviews", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            interviews = response.json()
            print(f"   ✅ Interviews endpoint working!")
            print(f"   Total Interviews: {len(interviews)}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        # Step 7: Test ATS reports endpoint
        print("\n7️⃣ Testing /api/admin/ats-reports...")
        response = requests.get(f"{BASE_URL}/admin/ats-reports", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            reports = response.json()
            print(f"   ✅ ATS Reports endpoint working!")
            print(f"   Total Reports: {len(reports)}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        # Step 8: Test login history endpoint
        print("\n8️⃣ Testing /api/admin/login-history...")
        response = requests.get(f"{BASE_URL}/admin/login-history", headers=headers)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            history = response.json()
            print(f"   ✅ Login History endpoint working!")
            print(f"   Total Records: {len(history)}")
        else:
            print(f"   ❌ Failed: {response.text}")
        
        print("\n" + "=" * 70)
        print("✅ ALL UNIFIED ADMIN ENDPOINTS TESTED")
        print("=" * 70)
        print("\n📋 Summary:")
        print("   • All admin routes now use the main user database")
        print("   • No separate admin database needed")
        print("   • Simplified architecture")
        print("   • Single source of truth for all data")
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Cannot connect to server!")
        print("   Make sure the Flask server is running on http://localhost:5000")
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")

if __name__ == "__main__":
    test_unified_admin()
