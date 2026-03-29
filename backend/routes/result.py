from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, FinalResultReport, AptitudeResult, InterviewSession, ATSResumeAnalysis

result_bp = Blueprint('result', __name__)

@result_bp.route('/final', methods=['GET'])
@jwt_required()
def get_final_result():
    # Get user_id from JWT token
    user_id = int(get_jwt_identity())
    
    # Get latest scores (allow partial data)
    aptitude = AptitudeResult.query.filter_by(user_id=user_id).order_by(
        AptitudeResult.test_date.desc()
    ).first()
    
    interview = InterviewSession.query.filter_by(user_id=user_id).order_by(
        InterviewSession.interview_date.desc()
    ).first()
    
    ats = ATSResumeAnalysis.query.filter_by(user_id=user_id).order_by(
        ATSResumeAnalysis.created_at.desc()
    ).first()
    
    # Allow partial data - get scores or use 0
    aptitude_score = aptitude.score if aptitude else 0
    interview_score = interview.interview_score if interview else 0
    ats_score = ats.ats_score if ats else 0
    
    # Calculate overall score only if at least one assessment is complete
    if aptitude or interview or ats:
        # Calculate weighted average only for completed assessments
        total_weight = 0
        weighted_sum = 0
        
        if aptitude:
            weighted_sum += aptitude_score * 0.3
            total_weight += 0.3
        if interview:
            weighted_sum += interview_score * 0.4
            total_weight += 0.4
        if ats:
            weighted_sum += ats_score * 0.3
            total_weight += 0.3
        
        # Normalize to 100 scale
        overall_score = (weighted_sum / total_weight) * (total_weight / 1.0) if total_weight > 0 else 0
        
        # Determine status
        if aptitude and interview and ats:
            # All assessments complete
            status = 'Selected' if overall_score >= 70 else 'Not Selected'
        else:
            # Partial completion
            status = 'Pending'
    else:
        overall_score = 0
        status = 'Pending'
    
    # Check if report exists
    report = FinalResultReport.query.filter_by(user_id=user_id).first()
    
    if report:
        # Update existing report
        report.aptitude_score = aptitude_score
        report.interview_score = interview_score
        report.ats_score = ats_score
        report.overall_score = round(overall_score, 2)
        report.status = status
    else:
        # Create new report
        report = FinalResultReport(
            user_id=user_id,
            aptitude_score=aptitude_score,
            interview_score=interview_score,
            ats_score=ats_score,
            overall_score=round(overall_score, 2),
            status=status
        )
        db.session.add(report)
    
    db.session.commit()
    
    return jsonify({
        'report_id': report.report_id,
        'user_id': user_id,
        'aptitude_score': aptitude_score,
        'interview_score': interview_score,
        'ats_score': ats_score,
        'overall_score': round(overall_score, 2),
        'status': status,
        'completed': {
            'aptitude': aptitude is not None,
            'interview': interview is not None,
            'ats': ats is not None
        },
        'breakdown': {
            'aptitude_weight': '30%',
            'interview_weight': '40%',
            'ats_weight': '30%'
        }
    }), 200

# Keep the old endpoint for backward compatibility
@result_bp.route('/final/<int:user_id>', methods=['GET'])
@jwt_required()
def get_final_result_by_id(user_id):
    # Verify the user_id matches the JWT token for security
    current_user_id = int(get_jwt_identity())
    if current_user_id != user_id:
        return jsonify({'error': 'Unauthorized access'}), 403
    
    # Get latest scores (allow partial data)
    aptitude = AptitudeResult.query.filter_by(user_id=user_id).order_by(
        AptitudeResult.test_date.desc()
    ).first()
    
    interview = InterviewSession.query.filter_by(user_id=user_id).order_by(
        InterviewSession.interview_date.desc()
    ).first()
    
    ats = ATSResumeAnalysis.query.filter_by(user_id=user_id).order_by(
        ATSResumeAnalysis.created_at.desc()
    ).first()
    
    # Allow partial data - get scores or use 0
    aptitude_score = aptitude.score if aptitude else 0
    interview_score = interview.interview_score if interview else 0
    ats_score = ats.ats_score if ats else 0
    
    # Calculate overall score only if at least one assessment is complete
    if aptitude or interview or ats:
        # Calculate weighted average only for completed assessments
        total_weight = 0
        weighted_sum = 0
        
        if aptitude:
            weighted_sum += aptitude_score * 0.3
            total_weight += 0.3
        if interview:
            weighted_sum += interview_score * 0.4
            total_weight += 0.4
        if ats:
            weighted_sum += ats_score * 0.3
            total_weight += 0.3
        
        # Normalize to 100 scale
        overall_score = (weighted_sum / total_weight) * (total_weight / 1.0) if total_weight > 0 else 0
        
        # Determine status
        if aptitude and interview and ats:
            # All assessments complete
            status = 'Selected' if overall_score >= 70 else 'Not Selected'
        else:
            # Partial completion
            status = 'Pending'
    else:
        overall_score = 0
        status = 'Pending'
    
    # Check if report exists
    report = FinalResultReport.query.filter_by(user_id=user_id).first()
    
    if report:
        # Update existing report
        report.aptitude_score = aptitude_score
        report.interview_score = interview_score
        report.ats_score = ats_score
        report.overall_score = round(overall_score, 2)
        report.status = status
    else:
        # Create new report
        report = FinalResultReport(
            user_id=user_id,
            aptitude_score=aptitude_score,
            interview_score=interview_score,
            ats_score=ats_score,
            overall_score=round(overall_score, 2),
            status=status
        )
        db.session.add(report)
    
    db.session.commit()
    
    return jsonify({
        'report_id': report.report_id,
        'user_id': user_id,
        'aptitude_score': aptitude_score,
        'interview_score': interview_score,
        'ats_score': ats_score,
        'overall_score': round(overall_score, 2),
        'status': status,
        'completed': {
            'aptitude': aptitude is not None,
            'interview': interview is not None,
            'ats': ats is not None
        },
        'breakdown': {
            'aptitude_weight': '30%',
            'interview_weight': '40%',
            'ats_weight': '30%'
        }
    }), 200
