"""View aptitude questions in the database"""
from app import app, db
from models import AptitudeQuestion

def view_questions():
    with app.app_context():
        questions = AptitudeQuestion.query.limit(10).all()
        
        print(f"\n{'='*80}")
        print(f"APTITUDE TEST QUESTIONS (First 10)")
        print(f"{'='*80}\n")
        
        for idx, q in enumerate(questions, 1):
            print(f"Question {idx}:")
            print(f"  Q: {q.question}")
            print(f"  A) {q.option_a}")
            print(f"  B) {q.option_b}")
            print(f"  C) {q.option_c}")
            print(f"  D) {q.option_d}")
            print(f"  Correct Answer: {q.correct_answer.upper()}")
            print(f"  Difficulty: {q.difficulty}")
            print(f"{'-'*80}\n")
        
        total = AptitudeQuestion.query.count()
        print(f"Total questions in database: {total}")
        print(f"{'='*80}\n")

if __name__ == '__main__':
    view_questions()
