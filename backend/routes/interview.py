from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, InterviewSession
from datetime import datetime
import os
import json
from werkzeug.utils import secure_filename
from services.emotion_detector import analyze_interview_video

interview_bp = Blueprint('interview', __name__)

ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'webm'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@interview_bp.route('/start', methods=['POST'])
@jwt_required()
def start_interview():
    try:
        current_user_id = int(get_jwt_identity())
        
        session = InterviewSession(
            user_id=current_user_id,
            interview_date=datetime.utcnow()
        )
        db.session.add(session)
        db.session.commit()
        
        return jsonify({
            'message': 'Interview session started',
            'interview_id': session.interview_id
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"Error starting interview: {str(e)}")
        return jsonify({'error': f'Failed to start interview: {str(e)}'}), 500

@interview_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_video():
    try:
        current_user_id = int(get_jwt_identity())
        
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400
        
        file = request.files['video']
        interview_id = request.form.get('interview_id')
        
        if not interview_id:
            return jsonify({'error': 'Interview ID is required'}), 400
        
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(f"{current_user_id}_{datetime.utcnow().timestamp()}_{file.filename}")
            upload_folder = 'uploads/videos'
            os.makedirs(upload_folder, exist_ok=True)
            filepath = os.path.join(upload_folder, filename)
            file.save(filepath)
            
            session = InterviewSession.query.get(interview_id)
            if session:
                session.video_path = filepath
                db.session.commit()
                
                return jsonify({
                    'message': 'Video uploaded successfully',
                    'video_path': filepath
                }), 200
            else:
                return jsonify({'error': 'Interview session not found'}), 404
        
        return jsonify({'error': 'Invalid file type'}), 400
    except Exception as e:
        db.session.rollback()
        print(f"Error uploading video: {str(e)}")
        return jsonify({'error': f'Failed to upload video: {str(e)}'}), 500

@interview_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze_interview():
    try:
        current_user_id = int(get_jwt_identity())
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        interview_id = data.get('interview_id')
        
        if not interview_id:
            return jsonify({'error': 'Interview ID is required'}), 400
        
        session = InterviewSession.query.get(interview_id)
        
        if not session:
            return jsonify({'error': 'Interview session not found'}), 404
        
        # AI scoring logic (simplified)
        confidence_weight = data.get('confidence', 0.7)
        communication_weight = data.get('communication', 0.8)
        technical_weight = data.get('technical', 0.75)
        
        interview_score = (confidence_weight * 0.3 + communication_weight * 0.4 + technical_weight * 0.3) * 100
        
        # Analyze facial emotions if video exists
        facial_score = 0
        emotion_data = None
        
        if session.video_path and os.path.exists(session.video_path):
            try:
                emotion_data = analyze_interview_video(session.video_path, sample_rate=30)
                facial_score = emotion_data.get('facial_score', 0)
                
                # Store emotion data
                session.dominant_emotion = emotion_data.get('dominant_emotion')
                session.emotion_scores = json.dumps(emotion_data.get('emotion_scores', {}))
                session.emotion_confidence = emotion_data.get('confidence')
                session.facial_score = facial_score
                
                # Adjust interview score with facial analysis (20% weight)
                interview_score = (interview_score * 0.8) + (facial_score * 0.2)
                
            except Exception as e:
                print(f"Error analyzing emotions: {str(e)}")
                # Continue without emotion analysis
        
        session.interview_score = round(interview_score, 2)
        db.session.commit()
        
        response_data = {
            'message': 'Interview analyzed successfully',
            'interview_score': session.interview_score
        }
        
        if emotion_data:
            response_data['emotion_analysis'] = {
                'dominant_emotion': emotion_data.get('dominant_emotion'),
                'facial_score': facial_score,
                'confidence': emotion_data.get('confidence'),
                'frames_analyzed': emotion_data.get('frames_analyzed')
            }
        
        return jsonify(response_data), 200
    except Exception as e:
        db.session.rollback()
        print(f"Error analyzing interview: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Failed to analyze interview: {str(e)}'}), 500

@interview_bp.route('/result/<int:user_id>', methods=['GET'])
@jwt_required()
def get_interview_result(user_id):
    session = InterviewSession.query.filter_by(user_id=user_id).order_by(
        InterviewSession.interview_date.desc()
    ).first()
    
    if not session:
        return jsonify({'error': 'No interview result found'}), 404
    
    result_data = {
        'interview_id': session.interview_id,
        'interview_score': session.interview_score,
        'interview_date': session.interview_date.isoformat(),
        'video_path': session.video_path
    }
    
    # Add emotion data if available
    if session.dominant_emotion:
        result_data['emotion_analysis'] = {
            'dominant_emotion': session.dominant_emotion,
            'emotion_scores': json.loads(session.emotion_scores) if session.emotion_scores else {},
            'emotion_confidence': session.emotion_confidence,
            'facial_score': session.facial_score
        }
    
    return jsonify(result_data), 200


@interview_bp.route('/analyze-frame', methods=['POST'])
@jwt_required()
def analyze_frame():
    """
    Analyze a single frame for real-time emotion detection
    """
    if 'frame' not in request.files:
        return jsonify({'error': 'No frame provided'}), 400
    
    file = request.files['frame']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    try:
        # Save temporary frame
        temp_path = f"temp_frame_{datetime.utcnow().timestamp()}.jpg"
        file.save(temp_path)
        
        # Analyze frame
        from services.emotion_detector import EmotionDetector
        detector = EmotionDetector()
        result = detector.analyze_image(temp_path)
        
        # Clean up
        os.remove(temp_path)
        
        return jsonify({
            'success': True,
            'emotion': result['dominant_emotion'],
            'confidence': result['confidence'],
            'all_emotions': result['emotion_scores']
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
