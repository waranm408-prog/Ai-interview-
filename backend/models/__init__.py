from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    user_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(15), unique=True)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('user', 'admin'), default='user')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship to profile
    profile = db.relationship('UserProfile', backref='user', uselist=False, cascade='all, delete-orphan')

class UserProfile(db.Model):
    __tablename__ = 'user_profiles'
    profile_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), unique=True, nullable=False)
    bio = db.Column(db.Text)
    avatar_url = db.Column(db.String(255))
    location = db.Column(db.String(100))
    website = db.Column(db.String(255))
    linkedin = db.Column(db.String(255))
    github = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class OTPVerification(db.Model):
    __tablename__ = 'otp_verification'
    otp_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    otp_code = db.Column(db.String(6), nullable=False)
    expiry_time = db.Column(db.DateTime, nullable=False)
    is_verified = db.Column(db.Boolean, default=False)

class AptitudeQuestion(db.Model):
    __tablename__ = 'aptitude_questions'
    question_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    question = db.Column(db.Text, nullable=False)
    option_a = db.Column(db.String(255), nullable=False)
    option_b = db.Column(db.String(255), nullable=False)
    option_c = db.Column(db.String(255), nullable=False)
    option_d = db.Column(db.String(255), nullable=False)
    correct_answer = db.Column(db.String(10), nullable=False)
    difficulty = db.Column(db.String(20), default='medium')

class AptitudeResult(db.Model):
    __tablename__ = 'aptitude_results'
    result_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    score = db.Column(db.Integer, nullable=False)
    test_date = db.Column(db.DateTime, default=datetime.utcnow)

class InterviewSession(db.Model):
    __tablename__ = 'interview_sessions'
    interview_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    video_path = db.Column(db.String(255))
    interview_score = db.Column(db.Float)
    interview_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Emotion detection fields
    dominant_emotion = db.Column(db.String(50))
    emotion_scores = db.Column(db.Text)  # JSON string of all emotions
    emotion_confidence = db.Column(db.Float)
    facial_score = db.Column(db.Float)
    
    # Relationship
    user = db.relationship('User', backref='interviews')

class ATSResumeAnalysis(db.Model):
    __tablename__ = 'ats_resume_analysis'
    analysis_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    resume_path = db.Column(db.String(500))
    ats_score = db.Column(db.Float)
    matching_skills = db.Column(db.Text)
    missing_skills = db.Column(db.Text)
    feedback = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship
    user = db.relationship('User', backref='ats_analyses')

class FinalResultReport(db.Model):
    __tablename__ = 'final_result_report'
    report_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    aptitude_score = db.Column(db.Integer)
    interview_score = db.Column(db.Float)
    ats_score = db.Column(db.Float)
    overall_score = db.Column(db.Float)
    status = db.Column(db.String(20))

class LoginHistory(db.Model):
    __tablename__ = 'login_history'
    log_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    role = db.Column(db.String(20))
    login_time = db.Column(db.DateTime, default=datetime.utcnow)
    logout_time = db.Column(db.DateTime)
    ip_address = db.Column(db.String(50))
    
    # Relationship
    user = db.relationship('User', backref='login_history')

# Admin Activity Tracking Tables

class AdminActivity(db.Model):
    __tablename__ = 'admin_activities'
    activity_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    admin_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    activity_type = db.Column(db.String(50), nullable=False)  # 'create', 'update', 'delete', 'view', 'export'
    target_type = db.Column(db.String(50), nullable=False)  # 'user', 'question', 'result', 'system'
    target_id = db.Column(db.Integer)  # ID of the affected record
    description = db.Column(db.Text)
    ip_address = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship to admin user
    admin = db.relationship('User', foreign_keys=[admin_id])

class AdminSettings(db.Model):
    __tablename__ = 'admin_settings'
    setting_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    setting_key = db.Column(db.String(100), unique=True, nullable=False)
    setting_value = db.Column(db.Text)
    setting_type = db.Column(db.String(20), default='string')  # 'string', 'number', 'boolean', 'json'
    description = db.Column(db.Text)
    updated_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class SystemStats(db.Model):
    __tablename__ = 'system_stats'
    stat_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    stat_date = db.Column(db.Date, nullable=False, unique=True)
    total_users = db.Column(db.Integer, default=0)
    total_tests_taken = db.Column(db.Integer, default=0)
    total_interviews = db.Column(db.Integer, default=0)
    total_resumes_analyzed = db.Column(db.Integer, default=0)
    avg_aptitude_score = db.Column(db.Float, default=0.0)
    avg_interview_score = db.Column(db.Float, default=0.0)
    avg_ats_score = db.Column(db.Float, default=0.0)
    selection_rate = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class AdminNotification(db.Model):
    __tablename__ = 'admin_notifications'
    notification_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    admin_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    notification_type = db.Column(db.String(50), default='info')  # 'info', 'warning', 'error', 'success'
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    read_at = db.Column(db.DateTime)

class DataBackup(db.Model):
    __tablename__ = 'data_backups'
    backup_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    backup_name = db.Column(db.String(200), nullable=False)
    backup_path = db.Column(db.String(500), nullable=False)
    backup_size = db.Column(db.Integer)  # Size in bytes
    backup_type = db.Column(db.String(50), default='full')  # 'full', 'incremental', 'users', 'results'
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='completed')  # 'pending', 'completed', 'failed'

class UserFeedback(db.Model):
    __tablename__ = 'user_feedback'
    feedback_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    feedback_type = db.Column(db.String(50), nullable=False)  # 'bug', 'feature', 'improvement', 'complaint'
    subject = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='pending')  # 'pending', 'reviewed', 'resolved', 'closed'
    admin_response = db.Column(db.Text)
    responded_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class QuestionBank(db.Model):
    __tablename__ = 'question_bank'
    bank_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    category = db.Column(db.String(100), nullable=False)  # 'aptitude', 'technical', 'behavioral'
    subcategory = db.Column(db.String(100))
    question_count = db.Column(db.Integer, default=0)
    difficulty_distribution = db.Column(db.Text)  # JSON string with difficulty counts
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class AdminDataStore(db.Model):
    """Flexible table to store all admin-related data"""
    __tablename__ = 'admin_data_store'
    data_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    admin_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    data_type = db.Column(db.String(100), nullable=False)  # 'report', 'export', 'analysis', 'config', 'custom'
    data_category = db.Column(db.String(100))  # Additional categorization
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    data_content = db.Column(db.Text)  # JSON string for flexible data storage
    file_path = db.Column(db.String(500))  # Path to associated file if any
    data_metadata = db.Column(db.Text)  # Additional metadata as JSON (renamed to avoid SQLAlchemy reserved word)
    status = db.Column(db.String(50), default='active')  # 'active', 'archived', 'deleted'
    is_public = db.Column(db.Boolean, default=False)  # Whether data is visible to other admins
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship to admin user
    admin = db.relationship('User', foreign_keys=[admin_id])


class AdminDashboardData(db.Model):
    """Comprehensive admin dashboard data table"""
    __tablename__ = 'admin_dashboard_data'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    
    # User Information
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    user_name = db.Column(db.String(100))
    user_email = db.Column(db.String(100))
    user_phone = db.Column(db.String(15))
    
    # Aptitude Test Data
    aptitude_score = db.Column(db.Integer)
    aptitude_total_questions = db.Column(db.Integer)
    aptitude_correct_answers = db.Column(db.Integer)
    aptitude_test_date = db.Column(db.DateTime)
    
    # Interview Data
    interview_id = db.Column(db.Integer, db.ForeignKey('interview_sessions.interview_id'))
    interview_score = db.Column(db.Float)
    interview_video_path = db.Column(db.String(500))
    interview_questions = db.Column(db.Text)  # JSON string
    interview_answers = db.Column(db.Text)  # JSON string
    interview_date = db.Column(db.DateTime)
    
    # ATS Report Data
    ats_score = db.Column(db.Float)
    ats_matching_skills = db.Column(db.Text)  # JSON array
    ats_missing_skills = db.Column(db.Text)  # JSON array
    ats_feedback = db.Column(db.Text)
    ats_resume_path = db.Column(db.String(500))
    ats_analysis_date = db.Column(db.DateTime)
    
    # Overall Analytics
    overall_score = db.Column(db.Float)
    status = db.Column(db.String(20))  # 'selected', 'rejected', 'pending'
    performance_rating = db.Column(db.String(20))  # 'excellent', 'good', 'avera