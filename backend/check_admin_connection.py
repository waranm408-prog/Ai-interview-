"""
Check Admin Database Connection
Verifies all admin-related database tables and data
"""
from app import app, db
from models import (
    User, AptitudeQuestion, AptitudeResult, InterviewSession,
    ATSResumeAnalysis, FinalResultReport, LoginHistory, AdminActivity
)
from sqlalchemy import text
import sys

def print_header(title):
    print("\n" + "="*80)
    print(f"  {title}")
    print("="*80)

def check_database_connection():
    """Test basic database connectivity"""
    print_header("DATABASE CONNECTION TEST")
    
    with app.app_context():
        try:
            # Test connection
            db.session.execute(text('SELECT 1'))
            print("✅ Database connection: SUCCESS")
            
            # Get database name from config
            db_uri = str(app.config['SQLALCHEMY_DATABASE_URI'])
            if '@' in db_uri:
                db_name = db_uri.split('/')[-1]
                print(f"   Database: {db_name}")
            
            return True
        except Exception as e:
            print(f"❌ Database connection: FAILED")
            print(f"   Error: {str(e)}")
            return False

def check_admin_users():
    """Check admin users in database"""
    print_header("ADMIN USERS CHECK")
    
    with app.app_context():
        try:
            # Get all admin users
            admins = User.query.filter_by(role='admin').all()
            
            if not admins:
                print("⚠️  No admin users found!")
                print("   Run: python create_admin_user.py")
                return False
            
            print(f"✅ Found {len(admins)} admin user(s):")
            for admin in admins:
                print(f"\n   Admin ID: {admin.user_id}")
                print(f"   Name: {admin.name}")
                print(f"   Email: {admin.email}")
                print(f"   Created: {admin.created_at}")
            
            return True
        except Exception as e:
            print(f"❌ Error checking admin users: {str(e)}")
            return False

def check_users_table():
    """Check users table"""
    print_header("USERS TABLE CHECK")
    
    with app.app_context():
        try:
            total_users = User.query.count()
            admin_count = User.query.filter_by(role='admin').count()
            user_count = User.query.filter_by(role='user').count()
            
            print(f"✅ Users table accessible")
            print(f"   Total users: {total_users}")
            print(f"   - Admins: {admin_count}")
            print(f"   - Regular users: {user_count}")
            
            if total_users > 0:
                recent = User.query.order_by(User.created_at.desc()).limit(3).all()
                print(f"\n   Recent users:")
                for user in recent:
                    print(f"   - {user.name} ({user.email}) - {user.role}")
            
            return True
        except Exception as e:
            print(f"❌ Error accessing users table: {str(e)}")
            return False

def check_questions_table():
    """Check aptitude questions table"""
    print_header("QUESTIONS TABLE CHECK")
    
    with app.app_context():
        try:
            total = AptitudeQuestion.query.count()
            easy = AptitudeQuestion.query.filter_by(difficulty='easy').count()
            medium = AptitudeQuestion.query.filter_by(difficulty='medium').count()
            hard = AptitudeQuestion.query.filter_by(difficulty='hard').count()
            
            print(f"✅ Questions table accessible")
            print(f"   Total questions: {total}")
            print(f"   - Easy: {easy}")
            print(f"   - Medium: {medium}")
            print(f"   - Hard: {hard}")
            
            if total == 0:
                print("\n   ⚠️  No questions found!")
                print("   Run: python add_aptitude_questions.py")
            
            return True
        except Exception as e:
            print(f"❌ Error accessing questions table: {str(e)}")
            return False

def check_interviews_table():
    """Check interviews table"""
    print_header("INTERVIEWS TABLE CHECK")
    
    with app.app_context():
        try:
            total = InterviewSession.query.count()
            
            print(f"✅ Interviews table accessible")
            print(f"   Total interviews: {total}")
            
            if total > 0:
                recent = InterviewSession.query.order_by(
                    InterviewSession.interview_date.desc()
                ).limit(3).all()
                
                print(f"\n   Recent interviews:")
                for interview in recent:
                    user = User.query.get(interview.user_id)
                    print(f"   - ID: {interview.interview_id}")
                    print(f"     User: {user.name if user else 'Unknown'}")
                    print(f"     Score: {interview.interview_score}")
                    print(f"     Date: {interview.interview_date}")
            
            return True
        except Exception as e:
            print(f"❌ Error accessing interviews table: {str(e)}")
            return False

def check_ats_table():
    """Check ATS reports table"""
    print_header("ATS REPORTS TABLE CHECK")
    
    with app.app_context():
        try:
            total = ATSResumeAnalysis.query.count()
            
            print(f"✅ ATS reports table accessible")
            print(f"   Total reports: {total}")
            
            if total > 0:
                recent = ATSResumeAnalysis.query.order_by(
                    ATSResumeAnalysis.created_at.desc()
                ).limit(3).all()
                
                print(f"\n   Recent reports:")
                for report in recent:
                    user = User.query.get(report.user_id)
                    print(f"   - ID: {report.analysis_id}")
                    print(f"     User: {user.name if user else 'Unknown'}")
                    print(f"     Score: {report.ats_score}")
                    print(f"     Date: {report.created_at}")
            
            return True
        except Exception as e:
            print(f"❌ Error accessing ATS reports table: {str(e)}")
            return False

def check_results_table():
    """Check aptitude results table"""
    print_header("APTITUDE RESULTS TABLE CHECK")
    
    with app.app_context():
        try:
            total = AptitudeResult.query.count()
            
            print(f"✅ Aptitude results table accessible")
            print(f"   Total test results: {total}")
            
            if total > 0:
                avg_score = db.session.query(
                    db.func.avg(AptitudeResult.score)
                ).scalar()
                
                print(f"   Average score: {avg_score:.2f}%")
                
                recent = AptitudeResult.query.order_by(
                    AptitudeResult.test_date.desc()
                ).limit(3).all()
                
                print(f"\n   Recent results:")
                for result in recent:
                    user = User.query.get(result.user_id)
                    print(f"   - User: {user.name if user else 'Unknown'}")
                    print(f"     Score: {result.score}%")
                    print(f"     Date: {result.test_date}")
            
            return True
        except Exception as e:
            print(f"❌ Error accessing results table: {str(e)}")
            return False

def check_admin_routes():
    """Check if admin routes are registered"""
    print_header("ADMIN ROUTES CHECK")
    
    with app.app_context():
        try:
            # Get all registered routes
            admin_routes = []
            for rule in app.url_map.iter_rules():
                if '/admin' in rule.rule:
                    admin_routes.append(f"{rule.methods} {rule.rule}")
            
            print(f"✅ Found {len(admin_routes)} admin routes:")
            
            # Group by endpoint
            routes_by_prefix = {}
            for route in sorted(admin_routes):
                prefix = route.split('/')[2] if len(route.split('/')) > 2 else 'other'
                if prefix not in routes_by_prefix:
                    routes_by_prefix[prefix] = []
                routes_by_prefix[prefix].append(route)
            
            for prefix, routes in routes_by_prefix.items():
                print(f"\n   {prefix.upper()}:")
                for route in routes[:5]:  # Show first 5
                    print(f"   - {route}")
                if len(routes) > 5:
                    print(f"   ... and {len(routes) - 5} more")
            
            return True
        except Exception as e:
            print(f"❌ Error checking routes: {str(e)}")
            return False

def generate_summary():
    """Generate summary report"""
    print_header("SUMMARY")
    
    with app.app_context():
        try:
            stats = {
                'users': User.query.count(),
                'admins': User.query.filter_by(role='admin').count(),
                'questions': AptitudeQuestion.query.count(),
                'interviews': InterviewSession.query.count(),
                'ats_reports': ATSResumeAnalysis.query.count(),
                'test_results': AptitudeResult.query.count()
            }
            
            print("\n📊 Database Statistics:")
            print(f"   Total Users: {stats['users']} ({stats['admins']} admins)")
            print(f"   Questions: {stats['questions']}")
            print(f"   Interviews: {stats['interviews']}")
            print(f"   ATS Reports: {stats['ats_reports']}")
            print(f"   Test Results: {stats['test_results']}")
            
            # Check if system is ready
            print("\n🎯 System Status:")
            
            issues = []
            if stats['admins'] == 0:
                issues.append("No admin users")
            if stats['questions'] == 0:
                issues.append("No questions")
            
            if issues:
                print("   ⚠️  Issues found:")
                for issue in issues:
                    print(f"   - {issue}")
            else:
                print("   ✅ All systems operational!")
            
            print("\n💡 Next Steps:")
            if stats['admins'] == 0:
                print("   1. Create admin user: python create_admin_user.py")
            if stats['questions'] == 0:
                print("   2. Add questions: python add_aptitude_questions.py")
            if stats['admins'] > 0 and stats['questions'] > 0:
                print("   1. Start backend: python start_server.py")
                print("   2. Start frontend: npm start (in frontend directory)")
                print("   3. Login as admin: admin@example.com / admin123")
            
        except Exception as e:
            print(f"❌ Error generating summary: {str(e)}")

def main():
    """Run all checks"""
    print("\n" + "="*80)
    print("  🔍 ADMIN DATABASE CONNECTION CHECK")
    print("="*80)
    
    checks = [
        ("Database Connection", check_database_connection),
        ("Admin Users", check_admin_users),
        ("Users Table", check_users_table),
        ("Questions Table", check_questions_table),
        ("Interviews Table", check_interviews_table),
        ("ATS Reports Table", check_ats_table),
        ("Aptitude Results Table", check_results_table),
        ("Admin Routes", check_admin_routes),
    ]
    
    results = []
    for name, check_func in checks:
        try:
            result = check_func()
            results.append((name, result))
        except Exception as e:
            print(f"\n❌ Unexpected error in {name}: {str(e)}")
            results.append((name, False))
    
    # Generate summary
    generate_summary()
    
    # Final status
    print("\n" + "="*80)
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    if passed == total:
        print(f"  ✅ ALL CHECKS PASSED ({passed}/{total})")
    else:
        print(f"  ⚠️  SOME CHECKS FAILED ({passed}/{total} passed)")
    
    print("="*80 + "\n")
    
    return 0 if passed == total else 1

if __name__ == '__main__':
    sys.exit(main())
