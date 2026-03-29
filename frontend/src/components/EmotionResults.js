import React from 'react';
import { Smile, Meh, Frown, AlertCircle, Zap, Eye } from 'lucide-react';

const EmotionResults = ({ emotionData }) => {
  if (!emotionData) {
    return (
      <div className="bg-gray-100 rounded-lg p-6 text-center text-gray-500">
        <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>No emotion data available</p>
      </div>
    );
  }

  const { dominant_emotion, emotion_scores, emotion_confidence, facial_score } = emotionData;

  // Get emotion icon and color
  const getEmotionDisplay = (emotion) => {
    const displays = {
      happy: { icon: Smile, color: 'text-green-500', bg: 'bg-green-100', label: 'Happy' },
      neutral: { icon: Meh, color: 'text-blue-500', bg: 'bg-blue-100', label: 'Neutral' },
      sad: { icon: Frown, color: 'text-gray-500', bg: 'bg-gray-100', label: 'Sad' },
      angry: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-100', label: 'Angry' },
      surprise: { icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-100', label: 'Surprised' },
      fear: { icon: AlertCircle, color: 'text-purple-500', bg: 'bg-purple-100', label: 'Fearful' },
      disgust: { icon: Frown, color: 'text-orange-500', bg: 'bg-orange-100', label: 'Disgusted' }
    };
    return displays[emotion?.toLowerCase()] || displays.neutral;
  };

  const dominantDisplay = getEmotionDisplay(dominant_emotion);
  const DominantIcon = dominantDisplay.icon;

  // Get score color
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Dominant Emotion Card */}
      <div className={`${dominantDisplay.bg} rounded-lg p-6`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`${dominantDisplay.color} p-3 bg-white rounded-full`}>
              <DominantIcon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Dominant Emotion</h3>
              <p className={`text-2xl font-bold ${dominantDisplay.color}`}>
                {dominantDisplay.label}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Confidence</p>
            <p className="text-2xl font-bold text-gray-800">
              {emotion_confidence?.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Facial Expression Score */}
      <div className="bg-white rounded-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Facial Expression Score</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  facial_score >= 80 ? 'bg-green-500' :
                  facial_score >= 60 ? 'bg-blue-500' :
                  facial_score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                } transition-all duration-500`}
                style={{ width: `${facial_score}%` }}
              />
            </div>
          </div>
          <div className={`text-3xl font-bold ${getScoreColor(facial_score)}`}>
            {facial_score?.toFixed(1)}
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Based on your facial expressions during the interview
        </p>
      </div>

      {/* All Emotions Breakdown */}
      {emotion_scores && Object.keys(emotion_scores).length > 0 && (
        <div className="bg-white rounded-lg p-6 border-2 border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Emotion Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(emotion_scores)
              .sort(([, a], [, b]) => b - a)
              .map(([emotion, score]) => {
                const display = getEmotionDisplay(emotion);
                const EmotionIcon = display.icon;
                return (
                  <div key={emotion} className="flex items-center gap-3">
                    <EmotionIcon className={`w-5 h-5 ${display.color}`} />
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {emotion}
                        </span>
                        <span className="text-sm text-gray-600">
                          {score?.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${display.color.replace('text', 'bg')} transition-all duration-300`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Tips based on emotion */}
      <div className="bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Tips for Improvement</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          {dominant_emotion === 'happy' && (
            <>
              <li>✓ Great job maintaining positive expressions!</li>
              <li>✓ Your enthusiasm shows through your facial expressions</li>
            </>
          )}
          {dominant_emotion === 'neutral' && (
            <>
              <li>• Try to show more engagement through facial expressions</li>
              <li>• Smile naturally when appropriate to show enthusiasm</li>
            </>
          )}
          {(dominant_emotion === 'sad' || dominant_emotion === 'fear') && (
            <>
              <li>• Practice relaxation techniques before interviews</li>
              <li>• Remember to breathe and maintain a calm demeanor</li>
              <li>• Focus on positive body language and expressions</li>
            </>
          )}
          {dominant_emotion === 'angry' && (
            <>
              <li>• Stay calm and composed during challenging questions</li>
              <li>• Practice maintaining a neutral to positive expression</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default EmotionResults;
