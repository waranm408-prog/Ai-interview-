from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, AptitudeQuestion, AptitudeResult
from datetime import datetime

aptitude_bp = Blueprint('aptitude', __name__)

@aptitude_bp.route('/questions', methods=['GET'])
@jwt_required()
def get_questions():
    try:
        current_user_id = int(get_jwt_identity())
        print(f"🔐 User {current_user_id} requesting questions")
        
        difficulty = request.args.get('difficulty', None)
        limit = int(request.args.get('limit', 10))
        
        print(f"📊 Fetching questions - Difficulty: {difficulty}, Limit: {limit}")
        
        # Query questions based on difficulty
        if difficulty and difficulty.lower() in ['easy', 'medium', 'hard']:
            questions = AptitudeQuestion.query.filter_by(difficulty=difficulty.lower()).limit(limit).all()
            print(f"📊 Found {len(questions)} questions with difficulty '{difficulty}'")
            
            # If no questions found with specified difficulty, get any questions
            if not questions:
                print(f"⚠️ No questions found with difficulty '{difficulty}', fetching any questions")
                questions = AptitudeQuestion.query.limit(limit).all()
        else:
            questions = AptitudeQuestion.query.limit(limit).all()
            print(f"📊 Found {len(questions)} questions (no difficulty filter)")
        
        questions_list = [{
            'question_id': q.question_id,
            'question': q.question,
            'options': {
                'a': q.option_a,
                'b': q.option_b,
                'c': q.option_c,
                'd': q.option_d
            },
            'correct_answer': q.correct_answer,
            'difficulty': q.difficulty
        } for q in questions]
        
        print(f"✅ Returning {len(questions_list)} questions")
        return jsonify({'questions': questions_list}), 200
        
    except Exception as e:
        print(f"❌ Error fetching questions: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e), 'questions': []}), 500

@aptitude_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_test():
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    answers = data.get('answers', {})
    correct_count = 0
    total_questions = len(answers)
    
    for question_id, user_answer in answers.items():
        question = AptitudeQuestion.query.get(int(question_id))
        if question:
            # Get the correct answer option text
            correct_option_letter = question.correct_answer.upper()
            correct_answer_text = getattr(question, f'option_{correct_option_letter.lower()}', None)
            
            if correct_answer_text and user_answer == correct_answer_text:
                correct_count += 1
    
    # Calculate percentage score
    score_percentage = round((correct_count / total_questions) * 100) if total_questions > 0 else 0
    
    result = AptitudeResult(
        user_id=current_user_id,
        score=score_percentage,
        test_date=datetime.utcnow()
    )
    db.session.add(result)
    db.session.commit()
    
    return jsonify({
        'message': 'Test submitted successfully',
        'score': correct_count,
        'score_percentage': score_percentage,
        'total_questions': total_questions,
        'result_id': result.result_id
    }), 200

@aptitude_bp.route('/result/<int:user_id>', methods=['GET'])
@jwt_required()
def get_result(user_id):
    result = AptitudeResult.query.filter_by(user_id=user_id).order_by(
        AptitudeResult.test_date.desc()
    ).first()
    
    if not result:
        return jsonify({'error': 'No result found'}), 404
    
    return jsonify({
        'result_id': result.result_id,
        'score': result.score,
        'test_date': result.test_date.isoformat()
    }), 200
