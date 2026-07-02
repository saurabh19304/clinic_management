import React from 'react';
import { SymptomCluster, MLComplaintSuggestion } from '../types';

interface SymptomClusterPanelProps {
  clusters: SymptomCluster[];
  mlSuggestions: MLComplaintSuggestion[];
  onClusterSelect: (cluster: SymptomCluster) => void;
  onComplaintSelect: (complaint: string) => void;
}

export const SymptomClusterPanel: React.FC<SymptomClusterPanelProps> = ({
  clusters,
  mlSuggestions,
  onClusterSelect,
  onComplaintSelect,
}) => {
  if (clusters.length === 0 && mlSuggestions.length === 0) return null;

  return (
    <div className="mb-6">
      {/* ML Suggestions */}
      {mlSuggestions.length > 0 && (
        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">🤖 AI Suggested Symptoms</h4>
          <div className="flex flex-wrap gap-2">
            {mlSuggestions.slice(0, 5).map((suggestion) => (
              <button
                key={suggestion.id}
                onClick={() => onComplaintSelect(suggestion.label)}
                className="px-3 py-2 bg-white border border-blue-300 rounded-lg text-sm hover:bg-blue-100"
                title={suggestion.reason}
              >
                {suggestion.label}
                <span className="ml-1 text-xs text-blue-600">({(suggestion.confidence * 100).toFixed(0)}%)</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Symptom Clusters */}
      {clusters.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-800 mb-3">📦 Symptom Clusters</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {clusters.map((cluster) => (
              <div
                key={cluster.id}
                className="p-3 bg-gray-50 rounded-lg border hover:border-blue-400 cursor-pointer"
                onClick={() => onClusterSelect(cluster)}
              >
                <h5 className="font-medium text-gray-800">{cluster.name}</h5>
                <div className="flex flex-wrap gap-1 mt-2">
                  {cluster.complaints.slice(0, 4).map((complaint) => (
                    <span key={complaint} className="text-xs bg-white px-2 py-1 rounded border">
                      {complaint}
                    </span>
                  ))}
                  {cluster.complaints.length > 4 && (
                    <span className="text-xs text-gray-500">+{cluster.complaints.length - 4} more</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SymptomClusterPanel;
