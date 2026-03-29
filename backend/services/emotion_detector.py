"""
Facial Emotion Detection Service
Uses DeepFace library for emotion analysis
"""

import os
import warnings

# Suppress warnings before imports
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
warnings.filterwarnings('ignore')

import logging
logging.getLogger('tensorflow').setLevel(logging.ERROR)
logging.getLogger('tensorflow').disabled = True

import cv2
import numpy as np
from deepface import DeepFace
import json

class EmotionDetector:
    """
    Detects emotions from video frames using DeepFace
    """
    
    # Emotion scoring weights
    EMOTION_WEIGHTS = {
        'happy': 2.0,
        'neutral': 1.5,
        'surprise': 1.2,
        'sad': 0.8,
        'angry': 0.5,
        'fear': 0.3,
        'disgust': 0.4
    }
    
    def __init__(self):
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
    
    def analyze_frame(self, frame):
        """
        Analyze a single frame for emotions
        
        Args:
            frame: numpy array (image frame)
            
        Returns:
            dict: emotion analysis result or None if no face detected
        """
        try:
            # Detect face first
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(faces) == 0:
                return None
            
            # Analyze emotion using DeepFace
            result = DeepFace.analyze(
                frame, 
                actions=['emotion'],
                enforce_detection=False,
                silent=True
            )
            
            # Handle both single result and list of results
            if isinstance(result, list):
                result = result[0]
            
            return {
                'dominant_emotion': result['dominant_emotion'],
                'emotions': result['emotion'],
                'region': result.get('region', {})
            }
            
        except Exception as e:
            print(f"Error analyzing frame: {str(e)}")
            return None
    
    def analyze_video(self, video_path, sample_rate=30):
        """
        Analyze video file for emotions
        
        Args:
            video_path: path to video file
            sample_rate: analyze every Nth frame (default: 30)
            
        Returns:
            dict: aggregated emotion analysis
        """
        if not os.path.exists(video_path):
            raise FileNotFoundError(f"Video file not found: {video_path}")
        
        cap = cv2.VideoCapture(video_path)
        frame_count = 0
        analyzed_frames = 0
        emotion_results = []
        
        try:
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break
                
                # Sample frames at specified rate
                if frame_count % sample_rate == 0:
                    result = self.analyze_frame(frame)
                    if result:
                        emotion_results.append(result)
                        analyzed_frames += 1
                
                frame_count += 1
            
        finally:
            cap.release()
        
        if not emotion_results:
            return {
                'dominant_emotion': 'neutral',
                'emotion_scores': {},
                'confidence': 0.0,
                'facial_score': 50.0,
                'frames_analyzed': 0
            }
        
        # Aggregate results
        return self._aggregate_emotions(emotion_results)
    
    def analyze_image(self, image_path):
        """
        Analyze a single image for emotions
        
        Args:
            image_path: path to image file
            
        Returns:
            dict: emotion analysis result
        """
        if not os.path.exists(image_path):
            raise FileNotFoundError(f"Image file not found: {image_path}")
        
        frame = cv2.imread(image_path)
        result = self.analyze_frame(frame)
        
        if not result:
            return {
                'dominant_emotion': 'neutral',
                'emotion_scores': {},
                'confidence': 0.0,
                'facial_score': 50.0
            }
        
        return self._process_single_result(result)
    
    def _aggregate_emotions(self, emotion_results):
        """
        Aggregate emotion results from multiple frames
        
        Args:
            emotion_results: list of emotion analysis results
            
        Returns:
            dict: aggregated emotion data
        """
        # Count dominant emotions
        emotion_counts = {}
        all_emotions = {}
        
        for result in emotion_results:
            dominant = result['dominant_emotion']
            emotion_counts[dominant] = emotion_counts.get(dominant, 0) + 1
            
            # Aggregate all emotion scores
            for emotion, score in result['emotions'].items():
                if emotion not in all_emotions:
                    all_emotions[emotion] = []
                all_emotions[emotion].append(score)
        
        # Calculate averages
        avg_emotions = {
            emotion: np.mean(scores) 
            for emotion, scores in all_emotions.items()
        }
        
        # Find dominant emotion
        dominant_emotion = max(emotion_counts.items(), key=lambda x: x[1])[0]
        
        # Calculate confidence (percentage of frames with dominant emotion)
        confidence = (emotion_counts[dominant_emotion] / len(emotion_results)) * 100
        
        # Calculate facial score based on emotion weights
        facial_score = self._calculate_facial_score(avg_emotions)
        
        return {
            'dominant_emotion': dominant_emotion,
            'emotion_scores': avg_emotions,
            'confidence': round(confidence, 2),
            'facial_score': round(facial_score, 2),
            'frames_analyzed': len(emotion_results)
        }
    
    def _process_single_result(self, result):
        """
        Process a single frame result
        
        Args:
            result: single emotion analysis result
            
        Returns:
            dict: processed emotion data
        """
        facial_score = self._calculate_facial_score(result['emotions'])
        
        return {
            'dominant_emotion': result['dominant_emotion'],
            'emotion_scores': result['emotions'],
            'confidence': result['emotions'][result['dominant_emotion']],
            'facial_score': round(facial_score, 2)
        }
    
    def _calculate_facial_score(self, emotions):
        """
        Calculate facial expression score (0-100)
        
        Args:
            emotions: dict of emotion scores
            
        Returns:
            float: facial score
        """
        weighted_score = 0
        total_weight = 0
        
        for emotion, score in emotions.items():
            weight = self.EMOTION_WEIGHTS.get(emotion.lower(), 1.0)
            weighted_score += score * weight
            total_weight += score
        
        if total_weight == 0:
            return 50.0
        
        # Normalize to 0-100 scale
        normalized_score = (weighted_score / total_weight) * 50
        return min(100.0, max(0.0, normalized_score))


# Utility function for easy import
def analyze_interview_video(video_path, sample_rate=30):
    """
    Convenience function to analyze interview video
    
    Args:
        video_path: path to video file
        sample_rate: analyze every Nth frame
        
    Returns:
        dict: emotion analysis results
    """
    detector = EmotionDetector()
    return detector.analyze_video(video_path, sample_rate)
