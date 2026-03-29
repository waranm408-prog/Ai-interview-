import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, StopCircle, Activity } from 'lucide-react';

const EmotionWebcam = ({ onEmotionDetected, isRecording }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const intervalRef = useRef(null);

  // Start webcam
  const startWebcam = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
    } catch (error) {
      console.error('Error accessing webcam:', error);
      alert('Unable to access webcam. Please check permissions.');
    }
  }, []);

  // Stop webcam
  const stopWebcam = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [stream]);

  // Capture frame and analyze
  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isAnalyzing) return;

    setIsAnalyzing(true);
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    // Convert canvas to blob
    canvas.toBlob(async (blob) => {
      if (!blob) {
        setIsAnalyzing(false);
        return;
      }

      const formData = new FormData();
      formData.append('frame', blob, 'frame.jpg');

      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/interview/analyze-frame', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentEmotion(data);
          if (onEmotionDetected) {
            onEmotionDetected(data);
          }
        }
      } catch (error) {
        console.error('Error analyzing frame:', error);
      } finally {
        setIsAnalyzing(false);
      }
    }, 'image/jpeg', 0.8);
  }, [isAnalyzing, onEmotionDetected]);

  // Start/stop analysis based on recording state
  useEffect(() => {
    if (isRecording && stream) {
      // Analyze every 3 seconds during recording
      intervalRef.current = setInterval(captureAndAnalyze, 3000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording, stream, captureAndAnalyze]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, [stopWebcam]);

  // Get emotion color
  const getEmotionColor = (emotion) => {
    const colors = {
      happy: 'text-green-500',
      neutral: 'text-blue-500',
      surprise: 'text-yellow-500',
      sad: 'text-gray-500',
      angry: 'text-red-500',
      fear: 'text-purple-500',
      disgust: 'text-orange-500'
    };
    return colors[emotion?.toLowerCase()] || 'text-gray-500';
  };

  return (
    <div className="emotion-webcam-container">
      <div className="relative bg-gray-900 rounded-lg overflow-hidden">
        {/* Video element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-auto"
        />
        
        {/* Hidden canvas for frame capture */}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Emotion overlay */}
        {currentEmotion && isRecording && (
          <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 animate-pulse" />
              <div>
                <div className={`font-bold ${getEmotionColor(currentEmotion.emotion)}`}>
                  {currentEmotion.emotion?.toUpperCase()}
                </div>
                <div className="text-xs text-gray-300">
                  {currentEmotion.confidence?.toFixed(1)}% confidence
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Recording indicator */}
        {isRecording && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
            <span className="text-sm font-medium">Recording</span>
          </div>
        )}
        
        {/* No stream message */}
        {!stream && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
            <div className="text-center text-gray-400">
              <Camera className="w-16 h-16 mx-auto mb-4" />
              <p>Camera not started</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Controls */}
      <div className="mt-4 flex gap-3">
        {!stream ? (
          <button
            onClick={startWebcam}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Camera className="w-5 h-5" />
            Start Camera
          </button>
        ) : (
          <button
            onClick={stopWebcam}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            <StopCircle className="w-5 h-5" />
            Stop Camera
          </button>
        )}
      </div>
    </div>
  );
};

export default EmotionWebcam;
