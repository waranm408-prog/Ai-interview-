"""
Alternative entry point for running the Flask application
Usage: python run.py
"""
from app import app

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
