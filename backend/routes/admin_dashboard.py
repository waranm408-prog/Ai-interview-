"""Admin Dashboard API routes"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import json

admin_dashboard_bp = Blueprint('admin_dashboard', __name__)

def is_admin():
    try:
        from models import User
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        return user and user.role == 'admin'
    except:
        return False

@admin_dashboard_bp.route('/all-data', methods=['GET'])
@jwt_required()
def get_all_dashboard_data():
    """Get all comprehensive dashboard data"""
    try:
        # Get current user
        current_user_id = get_jwt_identity()
        print(f"🔐 All-data request from user ID: {current_user_id}")
        
        if not is_admin():
            print(f"❌ User {current_user_id} is not admin")
            return jsonify({'error': 'Admin access required'}), 403
        
        from models import db, User, AptitudeResult, InterviewSession, ATSResumeAnalysis, LoginHistory
        from sqlalchemy import func
        
        # Get all users with their data
        users = User.query.filter_by(role='user').all()
        print(f"📊 Processing {len(users)} users")
        
        dashboard_data = []
        for user in users:
            # Get aptitude data
            aptitude = AptitudeResult.query.filter_by(user_id=user.user_id).order_by(AptitudeResult.test_date.desc()).first()
            
            # Get interview data
            interview = InterviewSession.query.filter_by(user_id=user.user_id).order_by(InterviewSession.interview_date.desc()).first()
            
            # Get ATS data
            ats = ATSResumeAnalysis.query.filter_by(user_id=user.user_id).order_by(ATSResumeAnalysis.created_at.desc()).first()
            
            # Get login history
            logins = LoginHistory.query.filter_by(user_id=user.user_id).order_by(LoginHistory.login_time.desc()).all()
            
            # Calculate overall score
            scores = []
            if aptitude:
                scores.append(aptitude.score)
            if interview:
                scores.append(interview.interview_score or 0)
            if ats:
                scores.append(ats.ats_score or 0)
            
            overall_score = sum(scores) / len(scores) if scores else 0
            
            # Determine status
            if overall_score >= 70:
                status = 'selected'
                rating = 'excellent' if overall_score >= 85 else 'good'
            elif overall_score >= 50:
                status = 'pending'
                rating = 'average'
            else:
                status = 'rejected'
                rating = 'poor'
            
            dashboard_data.append({
                'id': user.user_id,
                'user': {
                    'id': user.user_id,
                    'name': user.name,
                    'email': user.email,
                    'phone': user.phone,
                    'created_at': user.created_at.isoformat() if user.created_at else None
                },
                'aptitude': {
                    'score': aptitude.score if aptitude else None,
                    'test_date': aptitude.test_date.isoformat() if aptitude and aptitude.test_date else None
                } if aptitude else None,
                'interview': {
                    'id': interview.interview_id if interview else None,
                    'score': interview.interview_score if interview else None,
                    'video_path': interview.video_path if interview else None,
                    'date': interview.interview_date.isoformat() if interview and interview.interview_date else None
                } if interview else None,
                'ats': {
                    'score': ats.ats_score if ats else None,
                    'matching_skills': ats.matching_skills if ats else None,
                    'missing_skills': ats.missing_skills if ats else None,
                    'feedback': ats.feedback if ats else None,
                    'date': ats.created_at.isoformat() if ats and ats.created_at else None
                } if ats else None,
                'analytics': {
                    'overall_score': round(overall_score, 2),
                    'status': status,
                    'rating': rating
                },
                'login_history': {
                    'last_login': logins[0].login_time.isoformat() if logins else None,
                    'total_logins': len(logins),
                    'recent_logins': [l.login_time.isoformat() for l in logins[:5]]
                }
            })
        
        print(f"✅ All-data retrieved successfully: {len(dashboard_data)} records")
        
        return jsonify({
            'success': True,
            'data': dashboard_data,
            'total': len(dashboard_data)
        }), 200
        
    except Exception as e:
        print(f"❌ Error in all-data: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@admin_dashboard_bp.route('/user/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_dashboard_data(user_id):
    """Get detailed dashboard data for specific user"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        from models import User, AptitudeResult, InterviewSession, ATSResumeAnalysis, LoginHistory, AptitudeQuestion
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get all aptitude results
        aptitude_results = AptitudeResult.query.filter_by(user_id=user_id).order_by(AptitudeResult.test_date.desc()).all()
        
        # Get all interviews
        interviews = InterviewSession.query.filter_by(user_id=user_id).order_by(InterviewSession.interview_date.desc()).all()
        
        # Get all ATS analyses
        ats_analyses = ATSResumeAnalysis.query.filter_by(user_id=user_id).order_by(ATSResumeAnalysis.created_at.desc()).all()
        
        # Get login history
        logins = LoginHistory.query.filter_by(user_id=user_id).order_by(LoginHistory.login_time.desc()).all()
        
        return jsonify({
            'success': True,
            'user': {
                'id': user.user_id,
                'name': user.name,
                'email': user.email,
                'phone': user.phone,
                'role': user.role,
                'created_at': user.created_at.isoformat() if user.created_at else None
            },
            'aptitude_tests': [{
                'result_id': apt.result_id,
                'score': apt.score,
                'test_date': apt.test_date.isoformat() if apt.test_date else None
            } for apt in aptitude_results],
            'interviews': [{
                'interview_id': iv.interview_id,
                'score': iv.interview_score,
                'video_path': iv.video_path,
                'date': iv.interview_date.isoformat() if iv.interview_date else None
            } for iv in interviews],
            'ats_reports': [{
                'analysis_id': ats.analysis_id,
                'score': ats.ats_score,
                'matching_skills': ats.matching_skills,
                'missing_skills': ats.missing_skills,
                'feedback': ats.feedback,
                'date': ats.created_at.isoformat() if ats.created_at else None
            } for ats in ats_analyses],
            'login_history': [{
                'log_id': log.log_id,
                'login_time': log.login_time.isoformat() if log.login_time else None,
                'logout_time': log.logout_time.isoformat() if log.logout_time else None,
                'ip_address': log.ip_address
            } for log in logins]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_dashboard_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get overall analytics"""
    try:
        # Get current user
        current_user_id = get_jwt_identity()
        print(f"🔐 Analytics request from user ID: {current_user_id}")
        
        if not is_admin():
            print(f"❌ User {current_user_id} is not admin")
            return jsonify({'error': 'Admin access required'}), 403
        
        from models import db, User, AptitudeResult, InterviewSession, ATSResumeAnalysis
        from sqlalchemy import func
        
        total_users = User.query.filter_by(role='user').count()
        total_tests = AptitudeResult.query.count()
        total_interviews = InterviewSession.query.count()
        total_ats = ATSResumeAnalysis.query.count()
        
        avg_aptitude = db.session.query(func.avg(AptitudeResult.score)).scalar() or 0
        avg_interview = db.session.query(func.avg(InterviewSession.interview_score)).scalar() or 0
        avg_ats = db.session.query(func.avg(ATSResumeAnalysis.ats_score)).scalar() or 0
        
        print(f"✅ Analytics data retrieved successfully")
        
        return jsonify({
            'success': True,
            'analytics': {
                'total_users': total_users,
                'total_tests': total_tests,
                'total_interviews': total_interviews,
                'total_ats_reports': total_ats,
                'averages': {
                    'aptitude_score': round(avg_aptitude, 2),
                    'interview_score': round(avg_interview, 2),
                    'ats_score': round(avg_ats, 2)
                }
            }
        }), 200
        
    except Exception as e:
        print(f"❌ Error in analytics: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
