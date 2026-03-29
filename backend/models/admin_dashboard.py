"""Admin Dashboard comprehensive data model"""
from models import db
from datetime import datetime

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
    performance_rating = db.Column(db.String(20))  # 'excellent', 'good', 'average', 'poor'
    
    # Login History
    last_login = db.Column(db.DateTime)
    total_logins = db.Column(db.Integer, default=0)
    login_history = db.Column(db.Text)  # JSON array of login timestamps
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = db.relationship('User', foreign_keys=[user_id])
    interview = db.relationship('InterviewSession', foreign_keys=[interview_id])
