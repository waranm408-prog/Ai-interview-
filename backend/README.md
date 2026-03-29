# AI-Interview Performance Analyzer - Backend

Complete backend system with Python Flask + MySQL for interview performance analysis.

## Features

- User & Admin Authentication (JWT)
- Email/Phone OTP Verification
- Aptitude Test Processing
- Interview Session Management
- ATS Resume Analyzer
- AI Score Calculation
- Final Result Generation
- Admin Management System

## Tech Stack

- Python 3.x
- Flask (REST API)
- MySQL Database
- SQLAlchemy ORM
- Flask-JWT-Extended
- Flask-Bcrypt
- Flask-CORS

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create MySQL database:
```sql
CREATE DATABASE live_interview;
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Run the application:
```bash
python app.py
```

Server runs on `http://localhost:5000`

## API Endpoints

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- POST `/api/auth/send-otp` - Send OTP
- POST `/api/auth/verify-otp` - Verify OTP
- POST `/api/auth/reset-password` - Reset password
- GET `/api/auth/profile` - Get user profile

### Aptitude Test
- GET `/api/aptitude/questions` - Get questions
- POST `/api/aptitude/submit` - Submit test
- GET `/api/aptitude/result/<user_id>` - Get result

### Interview
- POST `/api/interview/start` - Start session
- POST `/api/interview/upload` - Upload video
- POST `/api/interview/analyze` - Analyze interview
- GET `/api/interview/result/<user_id>` - Get result

### ATS Resume
- POST `/api/ats/upload` - Upload resume
- POST `/api/ats/analyze` - Analyze resume
- GET `/api/ats/result/<user_id>` - Get result

### Final Result
- GET `/api/result/final/<user_id>` - Get final report

### Admin (Protected)
- GET `/api/admin/users` - Get all users
- DELETE `/api/admin/user/<id>` - Delete user
- POST `/api/admin/question` - Add question
- PUT `/api/admin/question/<id>` - Update question
- DELETE `/api/admin/question/<id>` - Delete question
- GET `/api/admin/interviews` - Get all interviews
- GET `/api/admin/ats-reports` - Get ATS reports
- GET `/api/admin/login-history` - Get login history

## Database Schema

8 tables: users, otp_verification, aptitude_questions, aptitude_results, interview_sessions, ats_resume_analysis, final_result_report, login_history

## Security

- JWT authentication
- Password hashing (bcrypt)
- OTP expiration (5 minutes)
- Role-based access control
- SQL injection prevention
- File upload validation
- CORS enabled
