"""Simplified Admin Table Model"""
from models import db
from datetime import datetime

class AdminTable(db.Model):
    """Unified admin table for all admin-related data"""
    __tablename__ = 'admin_table'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    
    # Admin User Data
    admin_user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    admin_user_name = db.Column(db.String(100))
    admin_user_email = db.Column(db.String(100))
    admin_user_role = db.Column(db.String(20))
    
    # Admin Question Data
    admin_question_id = db.Column(db.Integer)
    admin_question_text = db.Column(db.Text)
    admin_question_difficulty = db.Column(db.String(20))
    admin_question_type = db.Column(db.String(50))  # 'aptitude', 'interview'
    
    # Admin Interview Data
    admin_interview_id = db.Column(db.Integer)
    admin_interview_user_id = db.Column(db.Integer)
    admin_interview_user_name = db.Column(db.String(100))
    admin_interview_score = db.Column(db.Float)
    admin_interview_date = db.Column(db.DateTime)
    admin_interview_video_path = db.Column(db.String(500))
    
    # Admin ATS Data
    admin_ats_id = db.Column(db.Integer)
    admin_ats_user_id = db.Column(db.Integer)
    admin_ats_user_name = db.Column(db.String(100))
    admin_ats_score = db.Column(db.Float)
    admin_ats_matching_skills = db.Column(db.Text)  # JSON
    admin_ats_missing_skills = db.Column(db.Text)  # JSON
    admin_ats_feedback = db.Column(db.Text)
    admin_ats_date = db.Column(db.DateTime)
    
    # Admin Login Data
    admin_login_user_id = db.Column(db.Integer)
    admin_login_user_name = db.Column(db.String(100))
    admin_login_time = db.Column(db.DateTime)
    admin_login_logout_time = db.Column(db.DateTime)
    admin_login_ip_address = db.Column(db.String(50))
    
    # Admin Analysis Data
    admin_analysis_type = db.Column(db.String(50))  # 'overall', 'aptitude', 'interview', 'ats'
    admin_analysis_total_users = db.Column(db.Integer)
    admin_analysis_total_tests = db.Column(db.Integer)
    admin_analysis_avg_score = db.Column(db.Float)
    admin_analysis_pass_rate = db.Column(db.Float)
    admin_analysis_data = db.Column(db.Text)  # JSON for additional analytics
    
    # Metadata
    record_type = db.Column(db.String(50), nullable=False)  # 'user', 'question', 'interview', 'ats', 'login', 'analysis'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert model to dictionary"""
        return {
            'id': self.id,
            'record_type': self.record_type,
            
            # User data
            'admin_user_id': self.admin_user_id,
            'admin_user_name': self.admin_user_name,
            'admin_user_email': self.admin_user_email,
            'admin_user_role': self.admin_user_role,
            
            # Question data
            'admin_question_id': self.admin_question_id,
            'admin_question_text': self.admin_question_text,
            'admin_question_difficulty': self.admin_question_difficulty,
            'admin_question_type': self.admin_question_type,
            
            # Interview data
            'admin_interview_id': self.admin_interview_id,
            'admin_interview_user_id': self.admin_interview_user_id,
            'admin_interview_user_name': self.admin_interview_user_name,
            'admin_interview_score': self.admin_interview_score,
            'admin_interview_date': self.admin_interview_date.isoformat() if self.admin_interview_date else None,
            'admin_interview_video_path': self.admin_interview_video_path,
            
            # ATS data
            'admin_ats_id': self.admin_ats_id,
            'admin_ats_user_id': self.admin_ats_user_id,
            'admin_ats_user_name': self.admin_ats_user_name,
            'admin_ats_score': self.admin_ats_score,
            'admin_ats_matching_skills': self.admin_ats_matching_skills,
            'admin_ats_missing_skills': self.admin_ats_missing_skills,
            'admin_ats_feedback': self.admin_ats_feedback,
            'admin_ats_date': self.admin_ats_date.isoformat() if self.admin_ats_date else None,
            
            # Login data
            'admin_login_user_id': self.admin_login_user_id,
            'admin_login_user_name': self.admin_login_user_name,
            'admin_login_time': self.admin_login_time.isoformat() if self.admin_login_time else None,
            'admin_login_logout_time': self.admin_login_logout_time.isoformat() if self.admin_login_logout_time else None,
            'admin_login_ip_address': self.admin_login_ip_address,
            
            # Analysis data
            'admin_analysis_type': self.admin_analysis_type,
            'admin_analysis_total_users': self.admin_analysis_total_users,
            'admin_analysis_total_tests': self.admin_analysis_total_tests,
            'admin_analysis_avg_score': self.admin_analysis_avg_score,
            'admin_analysis_pass_rate': self.admin_analysis_pass_rate,
            'admin_analysis_data': self.admin_analysis_data,
            
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
