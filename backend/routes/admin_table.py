"""Admin Table Routes - Unified admin data management"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, AptitudeQuestion, InterviewSession, ATSResumeAnalysis, LoginHistory, AptitudeResult
from models.admin_table import AdminTable
from functools import wraps
from datetime import datetime
import json

admin_table_bp = Blueprint('admin_table', __name__)

def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        if not user or user.role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper

# ==================== SYNC DATA TO ADMIN TABLE ====================

@admin_table_bp.route('/sync-all', methods=['POST'])
@admin_required
def sync_all_data():
    """Sync all data from various tables to admin_table"""
    try:
        # Clear existing data
        AdminTable.query.delete()
        
        # Sync users
        sync_users()
        
        # Sync questions
        sync_questions()
        
        # Sync interviews
        sync_interviews()
        
        # Sync ATS reports
        sync_ats_reports()
        
        # Sync login history
        sync_login_history()
        
        # Generate analytics
        generate_analytics()
        
        db.session.commit()
        
        total_records = AdminTable.query.count()
        return jsonify({
            'message': 'All data synced successfully',
            'total_records': total_records
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

def sync_users():
    """Sync user data to admin table"""
    users = User.query.all()
    for user in users:
        admin_record = AdminTable(
            record_type='user',
            admin_user_id=user.user_id,
            admin_user_name=user.name,
            admin_user_email=user.email,
            admin_user_role=user.role
        )
        db.session.add(admin_record)

def sync_questions():
    """Sync question data to admin table"""
    questions = AptitudeQuestion.query.all()
    for q in questions:
        admin_record = AdminTable(
            record_type='question',
            admin_question_id=q.question_id,
            admin_question_text=q.question,
            admin_question_difficulty=q.difficulty,
            admin_question_type='aptitude'
        )
        db.session.add(admin_record)

def sync_interviews():
    """Sync interview data to admin table"""
    interviews = InterviewSession.query.all()
    for interview in interviews:
        user = User.query.get(interview.user_id)
        admin_record = AdminTable(
            record_type='interview',
            admin_interview_id=interview.interview_id,
            admin_interview_user_id=interview.user_id,
            admin_interview_user_name=user.name if user else 'Unknown',
            admin_interview_score=interview.interview_score,
            admin_interview_date=interview.interview_date,
            admin_interview_video_path=interview.video_path
        )
        db.session.add(admin_record)

def sync_ats_reports():
    """Sync ATS report data to admin table"""
    ats_reports = ATSResumeAnalysis.query.all()
    for ats in ats_reports:
        user = User.query.get(ats.user_id)
        admin_record = AdminTable(
            record_type='ats',
            admin_ats_id=ats.analysis_id,
            admin_ats_user_id=ats.user_id,
            admin_ats_user_name=user.name if user else 'Unknown',
            admin_ats_score=ats.ats_score,
            admin_ats_matching_skills=ats.matching_skills,
            admin_ats_missing_skills=ats.missing_skills,
            admin_ats_feedback=ats.feedback,
            admin_ats_date=ats.created_at
        )
        db.session.add(admin_record)

def sync_login_history():
    """Sync login history to admin table"""
    logins = LoginHistory.query.order_by(LoginHistory.login_time.desc()).limit(100).all()
    for login in logins:
        user = User.query.get(login.user_id)
        admin_record = AdminTable(
            record_type='login',
            admin_login_user_id=login.user_id,
            admin_login_user_name=user.name if user else 'Unknown',
            admin_login_time=login.login_time,
            admin_login_logout_time=login.logout_time,
            admin_login_ip_address=login.ip_address
        )
        db.session.add(admin_record)

def generate_analytics():
    """Generate analytics data"""
    # Overall analytics
    total_users = User.query.filter_by(role='user').count()
    total_tests = AptitudeResult.query.count()
    total_interviews = InterviewSession.query.count()
    
    # Average scores
    avg_aptitude = db.session.query(db.func.avg(AptitudeResult.score)).scalar() or 0
    avg_interview = db.session.query(db.func.avg(InterviewSession.interview_score)).scalar() or 0
    avg_ats = db.session.query(db.func.avg(ATSResumeAnalysis.ats_score)).scalar() or 0
    
    analytics_data = {
        'total_interviews': total_interviews,
        'avg_aptitude': round(avg_aptitude, 2),
        'avg_interview': round(avg_interview, 2),
        'avg_ats': round(avg_ats, 2)
    }
    
    admin_record = AdminTable(
        record_type='analysis',
        admin_analysis_type='overall',
        admin_analysis_total_users=total_users,
        admin_analysis_total_tests=total_tests,
        admin_analysis_avg_score=round((avg_aptitude + avg_interview + avg_ats) / 3, 2),
        admin_analysis_data=json.dumps(analytics_data)
    )
    db.session.add(admin_record)

# ==================== GET DATA FROM ADMIN TABLE ====================

@admin_table_bp.route('/users', methods=['GET'])
@admin_required
def get_admin_users():
    """Get all users from admin table"""
    users = AdminTable.query.filter_by(record_type='user').all()
    return jsonify({
        'users': [u.to_dict() for u in users]
    }), 200

@admin_table_bp.route('/questions', methods=['GET'])
@admin_required
def get_admin_questions():
    """Get all questions from admin table"""
    questions = AdminTable.query.filter_by(record_type='question').all()
    return jsonify({
        'questions': [q.to_dict() for q in questions]
    }), 200

@admin_table_bp.route('/interviews', methods=['GET'])
@admin_required
def get_admin_interviews():
    """Get all interviews from admin table"""
    interviews = AdminTable.query.filter_by(record_type='interview').all()
    return jsonify({
        'interviews': [i.to_dict() for i in interviews]
    }), 200

@admin_table_bp.route('/ats-reports', methods=['GET'])
@admin_required
def get_admin_ats():
    """Get all ATS reports from admin table"""
    ats_reports = AdminTable.query.filter_by(record_type='ats').all()
    return jsonify({
        'ats_reports': [a.to_dict() for a in ats_reports]
    }), 200

@admin_table_bp.route('/login-history', methods=['GET'])
@admin_required
def get_admin_logins():
    """Get login history from admin table"""
    logins = AdminTable.query.filter_by(record_type='login').order_by(
        AdminTable.admin_login_time.desc()
    ).limit(100).all()
    return jsonify({
        'login_history': [l.to_dict() for l in logins]
    }), 200

@admin_table_bp.route('/analytics', methods=['GET'])
@admin_required
def get_admin_analytics():
    """Get analytics from admin table"""
    analytics = AdminTable.query.filter_by(record_type='analysis').first()
    
    if not analytics:
        # Generate if not exists
        generate_analytics()
        db.session.commit()
        analytics = AdminTable.query.filter_by(record_type='analysis').first()
    
    if analytics:
        return jsonify(analytics.to_dict()), 200
    else:
        return jsonify({'error': 'No analytics available'}), 404

@admin_table_bp.route('/dashboard', methods=['GET'])
@admin_required
def get_admin_dashboard():
    """Get complete dashboard data from admin table"""
    # Get counts
    total_users = AdminTable.query.filter_by(record_type='user').count()
    total_questions = AdminTable.query.filter_by(record_type='question').count()
    total_interviews = AdminTable.query.filter_by(record_type='interview').count()
    total_ats = AdminTable.query.filter_by(record_type='ats').count()
    
    # Get recent data
    recent_users = AdminTable.query.filter_by(record_type='user').order_by(
        AdminTable.created_at.desc()
    ).limit(5).all()
    
    recent_interviews = AdminTable.query.filter_by(record_type='interview').order_by(
        AdminTable.admin_interview_date.desc()
    ).limit(5).all()
    
    # Get analytics
    analytics = AdminTable.query.filter_by(record_type='analysis').first()
    
    return jsonify({
        'total_users': total_users,
        'total_questions': total_questions,
        'total_interviews': total_interviews,
        'total_ats_reports': total_ats,
        'recent_users': [u.to_dict() for u in recent_users],
        'recent_interviews': [i.to_dict() for i in recent_interviews],
        'analytics': analytics.to_dict() if analytics else None
    }), 200

@admin_table_bp.route('/all-data', methods=['GET'])
@admin_required
def get_all_admin_data():
    """Get all data from admin table"""
    all_data = AdminTable.query.all()
    return jsonify({
        'total_records': len(all_data),
        'data': [d.to_dict() for d in all_data]
    }), 200

# ==================== STATISTICS ====================

@admin_table_bp.route('/stats', methods=['GET'])
@admin_required
def get_admin_stats():
    """Get statistics from admin table"""
    stats = {
        'total_users': AdminTable.query.filter_by(record_type='user').count(),
        'total_questions': AdminTable.query.filter_by(record_type='question').count(),
        'total_interviews': AdminTable.query.filter_by(record_type='interview').count(),
        'total_ats_reports': AdminTable.query.filter_by(record_type='ats').count(),
        'total_logins': AdminTable.query.filter_by(record_type='login').count(),
        'total_records': AdminTable.query.count()
    }
    
    return jsonify(stats), 200
