from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from flask_bcrypt import Bcrypt
from models import db, User, UserProfile, OTPVerification, LoginHistory
from datetime import datetime, timedelta
from utils.otp import generate_otp, send_email_otp, send_phone_otp
import random

auth_bp = Blueprint('auth', __name__)
bcrypt = Bcrypt()

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    
    new_user = User(
        name=data['name'],
        email=data['email'],
        phone=data.get('phone'),
        password=hashed_password,
        role=data.get('role', 'user')
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully', 'user_id': new_user.user_id}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not bcrypt.check_password_hash(user.password, data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Create token with user_id as string (JWT requires string identity)
    access_token = create_access_token(identity=str(user.user_id))
    
    # Debug: Print token info
    print(f"🔐 Token created for user {user.user_id} ({user.email})")
    print(f"   Token length: {len(access_token)}")
    print(f"   Token preview: {access_token[:50]}...")
    
    # Log login history
    login_log = LoginHistory(
        user_id=user.user_id,
        role=user.role,
        ip_address=request.remote_addr
    )
    db.session.add(login_log)
    db.session.commit()
    
    return jsonify({
        'token': access_token,  # Changed from 'access_token' to 'token' for frontend compatibility
        'access_token': access_token,  # Keep for backward compatibility
        'user': {
            'user_id': user.user_id,
            'name': user.name,
            'email': user.email,
            'role': user.role
        }
    }), 200

@auth_bp.route('/send-otp', methods=['POST'])
def send_otp():
    data = request.get_json()
    user = User.query.filter_by(email=data.get('email')).first()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    otp_code = generate_otp()
    expiry_time = datetime.utcnow() + timedelta(minutes=5)
    
    otp = OTPVerification(
        user_id=user.user_id,
        otp_code=otp_code,
        expiry_time=expiry_time
    )
    db.session.add(otp)
    db.session.commit()
    
    # Send OTP via email or phone
    if data.get('method') == 'email':
        send_email_otp(user.email, otp_code)
    elif data.get('method') == 'phone':
        send_phone_otp(user.phone, otp_code)
    
    return jsonify({
        'message': 'OTP sent successfully',
        'user_id': user.user_id
    }), 200

@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    data = request.get_json()
    otp = OTPVerification.query.filter_by(
        user_id=data['user_id'],
        otp_code=data['otp_code']
    ).first()
    
    if not otp:
        return jsonify({'error': 'Invalid OTP'}), 400
    
    if datetime.utcnow() > otp.expiry_time:
        return jsonify({'error': 'OTP expired'}), 400
    
    otp.is_verified = True
    db.session.commit()
    
    return jsonify({'message': 'OTP verified successfully'}), 200

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Verify OTP first
    otp = OTPVerification.query.filter_by(
        user_id=user.user_id,
        is_verified=True
    ).order_by(OTPVerification.otp_id.desc()).first()
    
    if not otp:
        return jsonify({'error': 'Please verify OTP first'}), 400
    
    hashed_password = bcrypt.generate_password_hash(data['new_password']).decode('utf-8')
    user.password = hashed_password
    db.session.commit()
    
    return jsonify({'message': 'Password reset successfully'}), 200

@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Get or create profile
    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.user_id)
        db.session.add(profile)
        db.session.commit()
    
    return jsonify({
        'user_id': user.user_id,
        'name': user.name,
        'email': user.email,
        'phone': user.phone or '',
        'bio': profile.bio or '',
        'avatar_url': profile.avatar_url or '',
        'location': profile.location or '',
        'website': profile.website or '',
        'linkedin': profile.linkedin or '',
        'github': profile.github or '',
        'role': user.role,
        'created_at': user.created_at.isoformat(),
        'updated_at': profile.updated_at.isoformat() if profile.updated_at else profile.created_at.isoformat()
    }), 200

@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    # Update user fields
    if 'name' in data and data['name'].strip():
        user.name = data['name'].strip()
    
    if 'email' in data and data['email'].strip():
        # Check if email is already taken by another user
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user and existing_user.user_id != current_user_id:
            return jsonify({'error': 'Email already in use'}), 400
        user.email = data['email'].strip()
    
    if 'phone' in data:
        phone = data['phone'].strip() if data['phone'] else None
        if phone:
            # Check if phone is already taken by another user
            existing_user = User.query.filter_by(phone=phone).first()
            if existing_user and existing_user.user_id != current_user_id:
                return jsonify({'error': 'Phone number already in use'}), 400
        user.phone = phone
    
    # Get or create profile
    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.user_id)
        db.session.add(profile)
    
    # Update profile fields
    if 'bio' in data:
        profile.bio = data['bio'].strip() if data['bio'] else None
    
    if 'avatar_url' in data:
        profile.avatar_url = data['avatar_url'].strip() if data['avatar_url'] else None
    
    if 'location' in data:
        profile.location = data['location'].strip() if data['location'] else None
    
    if 'website' in data:
        profile.website = data['website'].strip() if data['website'] else None
    
    if 'linkedin' in data:
        profile.linkedin = data['linkedin'].strip() if data['linkedin'] else None
    
    if 'github' in data:
        profile.github = data['github'].strip() if data['github'] else None
    
    # Update timestamp
    profile.updated_at = datetime.utcnow()
    
    try:
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'user': {
                'user_id': user.user_id,
                'name': user.name,
                'email': user.email,
                'phone': user.phone or '',
                'bio': profile.bio or '',
                'avatar_url': profile.avatar_url or '',
                'location': profile.location or '',
                'website': profile.website or '',
                'linkedin': profile.linkedin or '',
                'github': profile.github or '',
                'role': user.role,
                'updated_at': profile.updated_at.isoformat()
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update profile: {str(e)}'}), 500
