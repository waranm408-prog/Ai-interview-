from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, AptitudeQuestion, InterviewSession, ATSResumeAnalysis, LoginHistory
from functools import wraps

admin_bp = Blueprint('admin', __name__)

def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        current_user_id = get_jwt_identity()
        # Get user from database to check role
        user = User.query.get(current_user_id)
        if not user or user.role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users for admin"""
    try:
        users = User.query.all()
        users_list = [{
            'user_id': u.user_id,
            'name': u.name,
            'email': u.email,
            'phone': u.phone,
            'role': u.role,
            'created_at': u.created_at.isoformat() if u.created_at else None
        } for u in users]
        
        return jsonify(users_list), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/user/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    db.session.delete(user)
    db.session.commit()
    
    return jsonify({'message': 'User deleted successfully'}), 200

@admin_bp.route('/questions', methods=['GET'])
@admin_required
def get_all_questions():
    """Get all aptitude questions for admin management"""
    try:
        questions = AptitudeQuestion.query.all()
        questions_list = [{
            'question_id': q.question_id,
            'question': q.question,
            'option_a': q.option_a,
            'option_b': q.option_b,
            'option_c': q.option_c,
            'option_d': q.option_d,
            'correct_answer': q.correct_answer,
            'difficulty': q.difficulty
        } for q in questions]
        
        return jsonify(questions_list), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/question', methods=['POST'])
@admin_required
def add_question():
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
    
    return jsonify({'message': 'Question added successfully', 'question_id': question.question_id}), 201

@admin_bp.route('/question/<int:question_id>', methods=['PUT'])
@admin_required
def update_question(question_id):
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
    
    return jsonify({'message': 'Question updated successfully'}), 200

@admin_bp.route('/question/<int:question_id>', methods=['DELETE'])
@admin_required
def delete_question(question_id):
    question = AptitudeQuestion.query.get(question_id)
    if not question:
        return jsonify({'error': 'Question not found'}), 404
    
    db.session.delete(question)
    db.session.commit()
    
    return jsonify({'message': 'Question deleted successfully'}), 200

@admin_bp.route('/interviews', methods=['GET'])
@admin_required
def get_all_interviews():
    """Get all interviews with user details"""
    try:
        interviews = InterviewSession.query.all()
        interviews_list = []
        
        for i in interviews:
            # Get user details
            user = User.query.get(i.user_id)
            interviews_list.append({
                'interview_id': i.interview_id,
                'user_id': i.user_id,
                'user_name': user.name if user else 'Unknown',
                'user_email': user.email if user else 'Unknown',
                'video_path': i.video_path,
                'interview_score': i.interview_score,
                'dominant_emotion': i.dominant_emotion,
                'interview_date': i.interview_date.isoformat() if i.interview_date else None
            })
        
        return jsonify(interviews_list), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/ats-reports', methods=['GET'])
@admin_required
def get_ats_reports():
    """Get all ATS reports with user details"""
    try:
        reports = ATSResumeAnalysis.query.all()
        reports_list = []
        
        for r in reports:
            user = User.query.get(r.user_id)
            reports_list.append({
                'analysis_id': r.analysis_id,
                'user_id': r.user_id,
                'user_name': user.name if user else 'Unknown',
                'user_email': user.email if user else 'Unknown',
                'resume_path': r.resume_path,
                'ats_score': r.ats_score,
                'matching_skills': r.matching_skills.split(',') if r.matching_skills else [],
                'missing_skills': r.missing_skills.split(',') if r.missing_skills else [],
                'feedback': r.feedback,
                'created_at': r.created_at.isoformat() if r.created_at else None
            })
        
        return jsonify(reports_list), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/login-history', methods=['GET'])
@admin_required
def get_login_history():
    history = LoginHistory.query.order_by(LoginHistory.login_time.desc()).limit(100).all()
    history_list = [{
        'log_id': h.log_id,
        'user_id': h.user_id,
        'role': h.role,
        'login_time': h.login_time.isoformat(),
        'logout_time': h.logout_time.isoformat() if h.logout_time else None,
        'ip_address': h.ip_address
    } for h in history]
    
    return jsonify({'login_history': history_list}), 200

@admin_bp.route('/analytics', methods=['GET'])
@admin_required
def get_analytics():
    """Get dashboard statistics for admin"""
    total_users = User.query.count()
    total_questions = AptitudeQuestion.query.count()
    total_interviews = InterviewSession.query.count()
    total_ats_reports = ATSResumeAnalysis.query.count()
    
    # Get recent activity
    recent_users = User.query.order_by(User.created_at.desc()).limit(5).all()
    recent_interviews = InterviewSession.query.order_by(InterviewSession.interview_date.desc()).limit(5).all()
    
    return jsonify({
        'total_users': total_users,
        'total_questions': total_questions,
        'total_interviews': total_interviews,
        'total_ats_reports': total_ats_reports,
        'recent_users': [{
            'user_id': u.user_id,
            'name': u.name,
            'email': u.email,
            'created_at': u.created_at.isoformat()
        } for u in recent_users],
        'recent_interviews': [{
            'interview_id': i.interview_id,
            'user_id': i.user_id,
            'interview_score': i.interview_score,
            'interview_date': i.interview_date.isoformat()
        } for i in recent_interviews]
    }), 200
