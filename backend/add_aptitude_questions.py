"""Add more aptitude questions to the database"""
from app import app, db
from models import AptitudeQuestion

def add_questions():
    with app.app_context():
        # Check existing questions
        existing_count = AptitudeQuestion.query.count()
        print(f"📊 Current questions in database: {existing_count}")
        
        questions = [
            # Easy Questions (20 questions)
            {
                'question': 'If a train travels 120 km in 2 hours, what is its average speed?',
                'option_a': '50 km/h',
                'option_b': '60 km/h',
                'option_c': '70 km/h',
                'option_d': '80 km/h',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 15% of 200?',
                'option_a': '25',
                'option_b': '30',
                'option_c': '35',
                'option_d': '40',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'If x + 5 = 12, what is the value of x?',
                'option_a': '5',
                'option_b': '6',
                'option_c': '7',
                'option_d': '8',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'A rectangle has a length of 12 cm and width of 8 cm. What is its area?',
                'option_a': '88 cm²',
                'option_b': '92 cm²',
                'option_c': '96 cm²',
                'option_d': '100 cm²',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 25% of 80?',
                'option_a': '15',
                'option_b': '20',
                'option_c': '25',
                'option_d': '30',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'If a car travels 300 km in 5 hours, what is its average speed?',
                'option_a': '50 km/h',
                'option_b': '55 km/h',
                'option_c': '60 km/h',
                'option_d': '65 km/h',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'What is the square root of 144?',
                'option_a': '10',
                'option_b': '11',
                'option_c': '12',
                'option_d': '13',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 10 × 12?',
                'option_a': '110',
                'option_b': '120',
                'option_c': '130',
                'option_d': '140',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'If 5 apples cost $10, how much does 1 apple cost?',
                'option_a': '$1',
                'option_b': '$2',
                'option_c': '$3',
                'option_d': '$5',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 50% of 100?',
                'option_a': '25',
                'option_b': '40',
                'option_c': '50',
                'option_d': '75',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 8 + 7?',
                'option_a': '13',
                'option_b': '14',
                'option_c': '15',
                'option_d': '16',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'How many minutes are in 2 hours?',
                'option_a': '100',
                'option_b': '110',
                'option_c': '120',
                'option_d': '130',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 20 - 8?',
                'option_a': '10',
                'option_b': '11',
                'option_c': '12',
                'option_d': '13',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'If a dozen eggs cost $6, what is the cost per egg?',
                'option_a': '$0.25',
                'option_b': '$0.50',
                'option_c': '$0.75',
                'option_d': '$1.00',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 100 ÷ 4?',
                'option_a': '20',
                'option_b': '25',
                'option_c': '30',
                'option_d': '35',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 7 × 8?',
                'option_a': '54',
                'option_b': '56',
                'option_c': '58',
                'option_d': '60',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'How many days are in a week?',
                'option_a': '5',
                'option_b': '6',
                'option_c': '7',
                'option_d': '8',
                'correct_answer': 'C',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 15 + 25?',
                'option_a': '35',
                'option_b': '40',
                'option_c': '45',
                'option_d': '50',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'What is 9 × 9?',
                'option_a': '72',
                'option_b': '81',
                'option_c': '90',
                'option_d': '99',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            {
                'question': 'If you have $50 and spend $15, how much do you have left?',
                'option_a': '$30',
                'option_b': '$35',
                'option_c': '$40',
                'option_d': '$45',
                'correct_answer': 'B',
                'difficulty': 'easy'
            },
            
            # Medium Questions (20 questions)
            {
                'question': 'A book costs $45 after a 10% discount. What was the original price?',
                'option_a': '$48',
                'option_b': '$50',
                'option_c': '$52',
                'option_d': '$55',
                'correct_answer': 'B',
                'difficulty': 'medium'
            },
            {
                'question': 'What is the next number in the sequence: 2, 6, 12, 20, ?',
                'option_a': '28',
                'option_b': '30',
                'option_c': '32',
                'option_d': '34',
                'correct_answer': 'B',
                'difficulty': 'medium'
            },
            {
                'question': 'If 3x - 7 = 14, what is x?',
                'option_a': '5',
                'option_b': '6',
                'option_c': '7',
                'option_d': '8',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'What is the value of 2³ + 3²?',
                'option_a': '15',
                'option_b': '16',
                'option_c': '17',
                'option_d': '18',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'A company has 120 employees. If 30% are managers, how many managers are there?',
                'option_a': '30',
                'option_b': '36',
                'option_c': '40',
                'option_d': '45',
                'correct_answer': 'B',
                'difficulty': 'medium'
            },
            {
                'question': 'If 2x + 5 = 19, what is the value of x?',
                'option_a': '5',
                'option_b': '6',
                'option_c': '7',
                'option_d': '8',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'What is 35% of 200?',
                'option_a': '60',
                'option_b': '65',
                'option_c': '70',
                'option_d': '75',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'A product costs $80 after a 20% discount. What was the original price?',
                'option_a': '$90',
                'option_b': '$95',
                'option_c': '$100',
                'option_d': '$105',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'What is the next number: 3, 9, 27, 81, ?',
                'option_a': '162',
                'option_b': '216',
                'option_c': '243',
                'option_d': '324',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'If a = 3 and b = 4, what is a² + b²?',
                'option_a': '20',
                'option_b': '23',
                'option_c': '25',
                'option_d': '28',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'A train travels 450 km in 6 hours. What is its average speed?',
                'option_a': '70 km/h',
                'option_b': '75 km/h',
                'option_c': '80 km/h',
                'option_d': '85 km/h',
                'correct_answer': 'B',
                'difficulty': 'medium'
            },
            {
                'question': 'What is 18% of 250?',
                'option_a': '40',
                'option_b': '42',
                'option_c': '45',
                'option_d': '48',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'If 5x - 3 = 22, what is x?',
                'option_a': '4',
                'option_b': '5',
                'option_c': '6',
                'option_d': '7',
                'correct_answer': 'B',
                'difficulty': 'medium'
            },
            {
                'question': 'What is the average of 15, 25, 35, and 45?',
                'option_a': '25',
                'option_b': '28',
                'option_c': '30',
                'option_d': '32',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'A circle has a radius of 7 cm. What is its diameter?',
                'option_a': '10 cm',
                'option_b': '12 cm',
                'option_c': '14 cm',
                'option_d': '16 cm',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'What is 40% of 150?',
                'option_a': '50',
                'option_b': '55',
                'option_c': '60',
                'option_d': '65',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'If 4x + 8 = 32, what is x?',
                'option_a': '4',
                'option_b': '5',
                'option_c': '6',
                'option_d': '7',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'What is the next number: 5, 10, 20, 40, ?',
                'option_a': '60',
                'option_b': '70',
                'option_c': '80',
                'option_d': '90',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            {
                'question': 'A rectangle has perimeter 40 cm and length 12 cm. What is its width?',
                'option_a': '6 cm',
                'option_b': '8 cm',
                'option_c': '10 cm',
                'option_d': '12 cm',
                'correct_answer': 'B',
                'difficulty': 'medium'
            },
            {
                'question': 'What is 12² - 10²?',
                'option_a': '40',
                'option_b': '42',
                'option_c': '44',
                'option_d': '46',
                'correct_answer': 'C',
                'difficulty': 'medium'
            },
            
            # Hard Questions (10 questions)
            {
                'question': 'If x² - 5x + 6 = 0, what are the values of x?',
                'option_a': '1 and 6',
                'option_b': '2 and 3',
                'option_c': '2 and 4',
                'option_d': '3 and 4',
                'correct_answer': 'B',
                'difficulty': 'hard'
            },
            {
                'question': 'A number is increased by 20% and then decreased by 20%. What is the net change?',
                'option_a': '0%',
                'option_b': '2% decrease',
                'option_c': '4% decrease',
                'option_d': '5% decrease',
                'correct_answer': 'C',
                'difficulty': 'hard'
            },
            {
                'question': 'What is the sum of first 10 natural numbers?',
                'option_a': '45',
                'option_b': '50',
                'option_c': '55',
                'option_d': '60',
                'correct_answer': 'C',
                'difficulty': 'hard'
            },
            {
                'question': 'If log₂(x) = 5, what is x?',
                'option_a': '16',
                'option_b': '25',
                'option_c': '32',
                'option_d': '64',
                'correct_answer': 'C',
                'difficulty': 'hard'
            },
            {
                'question': 'A and B can complete a work in 12 days. A alone can do it in 20 days. In how many days can B alone complete it?',
                'option_a': '25 days',
                'option_b': '28 days',
                'option_c': '30 days',
                'option_d': '32 days',
                'correct_answer': 'C',
                'difficulty': 'hard'
            },
            {
                'question': 'What is the value of (2³)² × 2⁻⁴?',
                'option_a': '2',
                'option_b': '4',
                'option_c': '8',
                'option_d': '16',
                'correct_answer': 'B',
                'difficulty': 'hard'
            },
            {
                'question': 'If the ratio of A to B is 3:4 and B to C is 2:3, what is the ratio of A to C?',
                'option_a': '1:2',
                'option_b': '1:3',
                'option_c': '2:3',
                'option_d': '3:4',
                'correct_answer': 'A',
                'difficulty': 'hard'
            },
            {
                'question': 'What is the compound interest on $1000 at 10% per annum for 2 years?',
                'option_a': '$200',
                'option_b': '$205',
                'option_c': '$210',
                'option_d': '$215',
                'correct_answer': 'C',
                'difficulty': 'hard'
            },
            {
                'question': 'If 3ˣ = 81, what is x?',
                'option_a': '2',
                'option_b': '3',
                'option_c': '4',
                'option_d': '5',
                'correct_answer': 'C',
                'difficulty': 'hard'
            },
            {
                'question': 'A train 100m long passes a pole in 10 seconds. What is its speed in km/h?',
                'option_a': '30 km/h',
                'option_b': '36 km/h',
                'option_c': '40 km/h',
                'option_d': '45 km/h',
                'correct_answer': 'B',
                'difficulty': 'hard'
            }
        ]
        
        added_count = 0
        for q_data in questions:
            # Check if question already exists
            existing = AptitudeQuestion.query.filter_by(question=q_data['question']).first()
            if not existing:
                question = AptitudeQuestion(**q_data)
                db.session.add(question)
                added_count += 1
        
        db.session.commit()
        
        print(f"✅ Added {added_count} new questions")
        print(f"📊 Total questions now: {AptitudeQuestion.query.count()}")

if __name__ == '__main__':
    add_questions()
