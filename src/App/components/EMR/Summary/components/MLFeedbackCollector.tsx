import React, { useState } from 'react';
import { MLFeedback } from '../types';

interface MLFeedbackCollectorProps {
  onSubmit: (feedback: MLFeedback[]) => void;
}

export const MLFeedbackCollector: React.FC<MLFeedbackCollectorProps> = ({
  onSubmit,
}) => {
  const [feedback, setFeedback] = useState<MLFeedback[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sections = [
    { id: 'medical_history', name: 'Medical History' },
    { id: 'vital_signs', name: 'Vital Signs' },
    { id: 'complaints', name: 'Complaints' },
    { id: 'findings', name: 'Findings' },
    { id: 'diagnosis', name: 'Diagnosis' },
    { id: 'medicines', name: 'Medicines' },
  ];

  const handleFeedbackChange = (
    sectionId: string,
    feedbackType: 'positive' | 'negative' | 'neutral',
    feedbackText: string,
    accuracy?: number,
    usefulness?: number
  ) => {
    const newFeedback: MLFeedback = {
      section: sectionId,
      feedback_type: feedbackType,
      feedback_text: feedbackText,
      accuracy_rating: accuracy,
      usefulness_rating: usefulness,
      timestamp: new Date().toISOString(),
    };

    setFeedback((prev) => {
      const filtered = prev.filter((f) => f.section !== sectionId);
      return [...filtered, newFeedback];
    });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(feedback);
      setFeedback([]);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-purple-600 text-xl">🤖</span>
        <h4 className="font-semibold text-purple-800">ML Feedback</h4>
        <span className="ml-auto text-xs text-purple-600">
          Help improve AI suggestions
        </span>
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const sectionFeedback = feedback.find((f) => f.section === section.id);
          return (
            <div key={section.id} className="p-3 bg-white rounded border">
              <h5 className="font-medium text-gray-800 mb-2">{section.name}</h5>
              
              <div className="space-y-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFeedbackChange(section.id, 'positive', 'Good suggestions')}
                    className={`px-3 py-1 text-xs rounded ${
                      sectionFeedback?.feedback_type === 'positive'
                        ? 'bg-green-600 text-white'
                        : 'bg-green-100 text-green-800 hover:bg-green-200'
                    }`}
                  >
                    👍 Helpful
                  </button>
                  <button
                    onClick={() => handleFeedbackChange(section.id, 'negative', 'Poor suggestions')}
                    className={`px-3 py-1 text-xs rounded ${
                      sectionFeedback?.feedback_type === 'negative'
                        ? 'bg-red-600 text-white'
                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                    }`}
                  >
                    👎 Not Helpful
                  </button>
                  <button
                    onClick={() => handleFeedbackChange(section.id, 'neutral', 'Mixed')}
                    className={`px-3 py-1 text-xs rounded ${
                      sectionFeedback?.feedback_type === 'neutral'
                        ? 'bg-gray-600 text-white'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    😐 Mixed
                  </button>
                </div>

                {(sectionFeedback?.feedback_type === 'positive' || sectionFeedback?.feedback_type === 'negative') && (
                  <div className="flex gap-2 text-xs">
                    <div>
                      <label className="block text-gray-600 mb-1">Accuracy</label>
                      <select
                        value={sectionFeedback?.accuracy_rating || ''}
                        onChange={(e) => handleFeedbackChange(
                          section.id,
                          sectionFeedback.feedback_type,
                          sectionFeedback.feedback_text,
                          parseInt(e.target.value)
                        )}
                        className="p-1 border rounded"
                      >
                        <option value="">Rate</option>
                        <option value="1">1 - Poor</option>
                        <option value="2">2 - Fair</option>
                        <option value="3">3 - Good</option>
                        <option value="4">4 - Very Good</option>
                        <option value="5">5 - Excellent</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-600 mb-1">Usefulness</label>
                      <select
                        value={sectionFeedback?.usefulness_rating || ''}
                        onChange={(e) => handleFeedbackChange(
                          section.id,
                          sectionFeedback.feedback_type,
                          sectionFeedback.feedback_text,
                          sectionFeedback.accuracy_rating,
                          parseInt(e.target.value)
                        )}
                        className="p-1 border rounded"
                      >
                        <option value="">Rate</option>
                        <option value="1">1 - Not Useful</option>
                        <option value="2">2 - Slightly Useful</option>
                        <option value="3">3 - Moderately Useful</option>
                        <option value="4">4 - Very Useful</option>
                        <option value="5">5 - Extremely Useful</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {feedback.length > 0 && (
        <div className="mt-4 pt-4 border-t border-purple-200">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`px-4 py-2 rounded ${
              isSubmitting
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      )}
    </div>
  );
};

export default MLFeedbackCollector;
