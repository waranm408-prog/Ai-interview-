import random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import requests

def generate_otp():
    return str(random.randint(100000, 999999))

def send_email_otp(email, otp_code):
    try:
        import os
        # Get SMTP settings from environment variables
        sender_email = os.getenv('MAIL_USERNAME', 'your-email@gmail.com')
        sender_password = os.getenv('MAIL_PASSWORD', 'your-app-password')
        mail_server = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
        mail_port = int(os.getenv('MAIL_PORT', 587))
        
        # Skip if credentials not configured
        if sender_email == 'your-email@gmail.com' or sender_password == 'your-app-password':
            print("Warning: Email credentials not configured. Skipping email send.")
            return False
        
        message = MIMEMultipart()
        message["From"] = sender_email
        message["To"] = email
        message["Subject"] = "Your OTP Code"
        
        body = f"Your OTP code is: {otp_code}\nValid for 5 minutes."
        message.attach(MIMEText(body, "plain"))
        
        with smtplib.SMTP(mail_server, mail_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(message)
        
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

def send_phone_otp(phone, otp_code):
    try:
        import os
        # Get SMS settings from environment variables
        api_url = os.getenv('SMS_API_URL', 'https://your-sms-provider.com/api/send')
        api_key = os.getenv('SMS_API_KEY', 'your-api-key')
        
        # Skip if credentials not configured
        if api_url == 'https://your-sms-provider.com/api/send' or api_key == 'your-api-key':
            print("Warning: SMS credentials not configured. Skipping SMS send.")
            return False
        
        payload = {
            "phone": phone,
            "message": f"Your OTP code is: {otp_code}",
            "api_key": api_key
        }
        
        response = requests.post(api_url, json=payload)
        return response.status_code == 200
    except Exception as e:
        print(f"Error sending SMS: {e}")
        return False
