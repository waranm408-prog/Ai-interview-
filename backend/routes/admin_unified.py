"""
Unified Admin Routes - Uses main user database
All admin functionality consolidated here
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import (
    db, User, AptitudeQuestion, AptitudeResult, 
    InterviewSession, ATSResumeAnalysis, LoginHistory
)
from sqlalchemy import func
from datetime import datetime

admin_unified_bp = Blueprint('admin_unified', __name__)

def is_admin():
    """Check if current user is admin"""
    try:
        current_user_id = int(get_jwt_identity())
        user = User.query.get(current_user_id)
        return user and user.role == 'admin'
    except:
        return False

# ============================================
# DASHBOARD & ANALYTICS
# ============================================

@admin_unified_bp.route('/dashboard/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get overall system analytics"""
    try:
        current_user_id = int(get_jwt_identity())
        print(f"🔐 Analytics - JWT validated, user_id: {current_user_id}")
    except Exception as e:
        print(f"❌ Analytics - JWT validation failed: {e}")
        raise
    
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        # Count totals
        total_users = User.query.filter_by(role='user').count()
        total_tests = AptitudeResult.query.count()
        total_interviews = InterviewSession.query.count()
        total_ats = ATSResumeAnalysis.query.count()
        
        # Calculate averages
        avg_aptitude = db.session.query(func.avg(AptitudeResult.score)).scalar() or 0
        avg_interview = db.session.query(func.avg(InterviewSession.interview_score)).scalar() or 0
        avg_ats = db.session.query(func.avg(ATSResumeAnalysis.ats_score)).scalar() or 0
        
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
        return jsonify({'error': str(e)}), 500

@admin_unified_bp.route('/dashboard/all-data', methods=['GET'])
@jwt_required()
def get_all_dashboard_data():
    """Get comprehensive data for all users"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        users = User.query.filter_by(role='user').all()
        dashboard_data = []
        
        for user in users:
            # Get latest results
            aptitude = AptitudeResult.query.filter_by(user_id=user.user_id).order_by(AptitudeResult.test_date.desc()).first()
            interview = InterviewSession.query.filter_by(user_id=user.user_id).order_by(InterviewSession.interview_date.desc()).first()
            ats = ATSResumeAnalysis.query.filter_by(user_id=user.user_id).order_by(ATSResumeAnalysis.created_at.desc()).first()
            logins = LoginHistory.query.filter_by(user_id=user.user_id).order_by(LoginHistory.login_time.desc()).all()
            
            # Calculate overall score
            scores = []
            if aptitude:
                scores.append(aptitude.score)
            if interview and interview.interview_score:
                scores.append(interview.interview_score)
            if ats and ats.ats_score:
                scores.append(ats.ats_score)
            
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
        
        return jsonify({
            'success': True,
            'data': dashboard_data,
            'total': len(dashboard_data)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ============================================
# USER MANAGEMENT
# ============================================

@admin_unified_bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    """Get all users"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        users = User.query.filter_by(role='user').all()
        return jsonify([{
            'user_id': u.user_id,
            'name': u.name,
            'email': u.email,
            'phone': u.phone,
            'created_at': u.created_at.isoformat() if u.created_at else None
        } for u in users]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_unified_bp.route('/user/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    """Delete a user"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        if user.role == 'admin':
            return jsonify({'error': 'Cannot delete admin user'}), 403
        
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'User deleted'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ============================================
# QUESTION MANAGEMENT
# ============================================

@admin_unified_bp.route('/questions', methods=['GET'])
@jwt_required()
def get_questions():
    """Get all questions"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        questions = AptitudeQuestion.query.all()
        return jsonify([{
            'question_id': q.question_id,
            'question': q.question,
            'option_a': q.option_a,
            'option_b': q.option_b,
            'option_c': q.option_c,
            'option_d': q.option_d,
            'correct_answer': q.correct_answer,
            'difficulty': q.difficulty
        } for q in questions]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_unified_bp.route('/question', methods=['POST'])
@jwt_required()
def add_question():
    """Add new question"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        data = request.get_json()
        
        question = AptitudeQuestion(
            question=data['question'],
            option_a=data['option_a'],
            option_b=data['option_b'],
            option_c=data['option_c'],
            option_d=data['option_d'],
            correct_answer=data['correct_answer'],
            difficulty=data.get('difficulty', 'medium')
        )
        
        db.session.add(question)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Question added',
            'question_id': question.question_id
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_unified_bp.route('/question/<int:question_id>', methods=['PUT'])
@jwt_required()
def update_question(question_id):
    """Update question"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        question = AptitudeQuestion.query.get(question_id)
        if not question:
            return jsonify({'error': 'Question not found'}), 404
        
        data = request.get_json()
        
        question.question = data.get('question', question.question)
        question.option_a = data.get('option_a', question.option_a)
        question.option_b = data.get('option_b', question.option_b)
        question.option_c = data.get('option_c', question.option_c)
        question.option_d = data.get('option_d', question.option_d)
        question.correct_answer = data.get('correct_answer', question.correct_answer)
        question.difficulty = data.get('difficulty', question.difficulty)
        
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Question updated'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_unified_bp.route('/question/<int:question_id>', methods=['DELETE'])
@jwt_required()
def delete_question(question_id):
    """Delete question"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        question = AptitudeQuestion.query.get(question_id)
        if not question:
            return jsonify({'error': 'Question not found'}), 404
        
        db.session.delete(question)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Question deleted'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ============================================
# INTERVIEW MANAGEMENT
# ============================================

@admin_unified_bp.route('/interviews', methods=['GET'])
@jwt_required()
def get_interviews():
    """Get all interviews"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        interviews = InterviewSession.query.join(User).all()
        return jsonify([{
            'interview_id': i.interview_id,
            'user_id': i.user_id,
            'user_name': i.user.name,
            'user_email': i.user.email,
            'video_path': i.video_path,
            'interview_score': i.interview_score,
            'interview_date': i.interview_date.isoformat() if i.interview_date else None,
            'dominant_emotion': i.dominant_emotion,
            'emotion_confidence': i.emotion_confidence,
            'facial_score': i.facial_score
        } for i in interviews]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ============================================
# ATS REPORTS
# ============================================

@admin_unified_bp.route('/ats-reports', methods=['GET'])
@jwt_required()
def get_ats_reports():
    """Get all ATS reports"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        reports = ATSResumeAnalysis.query.join(User).all()
        return jsonify([{
            'analysis_id': r.analysis_id,
            'user_id': r.user_id,
            'user_name': r.user.name,
            'user_email': r.user.email,
            'resume_path': r.resume_path,
            'ats_score': r.ats_score,
            'matching_skills': r.matching_skills,
            'missing_skills': r.missing_skills,
            'feedback': r.feedback,
            'created_at': r.created_at.isoformat() if r.created_at else None
        } for r in reports]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ============================================
# LOGIN HISTORY
# ============================================

@admin_unified_bp.route('/login-history', methods=['GET'])
@jwt_required()
def get_login_history():
    """Get login history for all users"""
    if not is_admin():
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        history = LoginHistory.query.join(User).order_by(LoginHistory.login_time.desc()).limit(100).all()
        return jsonify([{
            'log_id': h.log_id,
            'user_id': h.user_id,
            'user_name': h.user.name if h.user else 'Unknown',
            'user_email': h.user.email if h.user else 'Unknown',
            'role': h.role,
            'login_time': h.login_time.isoformat() if h.login_time else None,
            'logout_time': h.logout_time.isoformat() if h.logout_time else None,
            'ip_address': h.ip_address
        } for h in history]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
