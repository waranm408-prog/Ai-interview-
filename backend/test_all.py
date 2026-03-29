"""
Complete Test Suite - Tests everything
"""
import subprocess
import sys

def run_test(script_name, description):
    """Run a test script and report results"""
    print(f"\n{'='*70}")
    print(f"🧪 {description}")
    print(f"{'='*70}\n")
    
    try:
        result = subprocess.run(
            [sys.executable, script_name],
            capture_output=False,
            text=True
        )
        return result.returncode == 0
    except Exception as e:
        print(f"❌ Error running {script_name}: {e}")
        return False

def main():
    print("\n" + "="*70)
    print("🚀 RUNNING COMPLETE TEST SUITE")
    print("="*70)
    
    tests = [
        ("debug_jwt_token.py", "JWT Token Debug Test"),
        ("test_unified_admin.py", "Unified Admin API Test"),
    ]
    
    results = []
    for script, description in tests:
        success = run_test(script, description)
        results.append((description, success))
    
    # Summary
    print("\n" + "="*70)
    print("📊 TEST SUMMARY")
    print("="*70)
    
    for description, success in results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {description}")
    
    all_passed = all(success for _, success in results)
    
    print("\n" + "="*70)
    if all_passed:
        print("🎉 ALL TESTS PASSED!")
        print("="*70)
        print("\n✅ Your admin backend is working correctly!")
        print("✅ JWT tokens are being generated and validated properly!")
        print("✅ All admin endpoints are accessible!")
        print("\n📝 Next steps:")
        print("   1. Clear browser localStorage")
        print("   2. Login as admin (admin@example.com / admin123)")
        print("   3. Access admin dashboard")
        print("   4. Verify all pages work")
    else:
        print("❌ SOME TESTS FAILED")
        print("="*70)
        print("\n🔍 Troubleshooting:")
        print("   1. Make sure Flask server is running")
        print("   2. Check .env file exists and has JWT_SECRET_KEY")
        print("   3. Verify admin user exists in database")
        print("   4. Check server logs for errors")
    
    print("\n")

if __name__ == "__main__":
    main()
