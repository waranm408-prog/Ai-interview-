from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, ATSResumeAnalysis
from datetime import datetime
from werkzeug.utils import secure_filename
from services.ats_analyzer import extract_text_from_pdf, extract_text_from_docx, calculate_ats_score
import os

ats_bp = Blueprint('ats', __name__)

ALLOWED_EXTENSIONS = {'pdf', 'docx'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@ats_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_resume():
    current_user_id = int(get_jwt_identity())
    
    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file provided'}), 400
    
    file = request.files['resume']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(f"{current_user_id}_{datetime.utcnow().timestamp()}_{file.filename}")
        upload_folder = 'uploads/resumes'
        os.makedirs(upload_folder, exist_ok=True)
        filepath = os.path.join(upload_folder, filename)
        file.save(filepath)
        
        return jsonify({
            'message': 'Resume uploaded successfully',
            'filepath': filepath
        }), 200
    
    return jsonify({'error': 'Invalid file type'}), 400

@ats_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze_resume():
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    filepath = data.get('filepath')
    job_description = data.get('job_description', '')
    
    if not os.path.exists(filepath):
        return jsonify({'error': 'Resume file not found'}), 404
    
    # Extract text from resume
    if filepath.endswith('.pdf'):
        resume_text = extract_text_from_pdf(filepath)
    elif filepath.endswith('.docx'):
        resume_text = extract_text_from_docx(filepath)
    else:
        return jsonify({'error': 'Unsupported file format'}), 400
    
    # Calculate ATS score
    result = calculate_ats_score(resume_text, job_description)
    
    # Save analysis with resume path
    analysis = ATSResumeAnalysis(
        user_id=current_user_id,
        resume_path=filepath,
        ats_score=result['ats_score'],
        matching_skills=', '.join(result['matching_skills']),
        missing_skills=', '.join(result['missing_skills']),
        feedback=result['feedback']
    )
    db.session.add(analysis)
    db.session.commit()
    
    return jsonify({
        'message': 'Resume analyzed successfully',
        'analysis_id': analysis.analysis_id,
        'ats_score': result['ats_score'],
        'matching_skills': result['matching_skills'],
        'missing_skills': result['missing_skills'],
        'feedback': result['feedback']
    }), 200

@ats_bp.route('/result/<int:user_id>', methods=['GET'])
@jwt_required()
def get_ats_result(user_id):
    analysis = ATSResumeAnalysis.query.filter_by(user_id=user_id).order_by(
        ATSResumeAnalysis.created_at.desc()
    ).first()
    
    if not analysis:
        return jsonify({'error': 'No ATS result found'}), 404
    
    return jsonify({
        'analysis_id': analysis.analysis_id,
        'ats_score': analysis.ats_score,
        'matching_skills': analysis.matching_skills.split(', ') if analysis.matching_skills else [],
        'missing_skills': analysis.missing_skills.split(', ') if analysis.missing_skills else [],
        'feedback': analysis.feedback,
        'created_at': analysis.created_at.isoformat()
    }), 200
