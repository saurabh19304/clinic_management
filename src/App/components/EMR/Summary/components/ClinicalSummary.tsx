import React from 'react';
import { ClinicalSummary as ClinicalSummaryType } from '../types';

interface ClinicalSummaryProps {
  summary: ClinicalSummaryType | null;
  onUpdate: (summary: ClinicalSummaryType) => void;
}

export const ClinicalSummary: React.FC<ClinicalSummaryProps> = ({
  summary,
  onUpdate,
}) => {
  if (!summary) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-100 text-green-800';
      case 'improving': return 'bg-blue-100 text-blue-800';
      case 'worsening': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'routine': return 'bg-green-100 text-green-800';
      case 'urgent': return 'bg-orange-100 text-orange-800';
      case 'emergency': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-blue-600 text-xl">📋</span>
        <h4 className="font-semibold text-blue-800">Clinical Summary</h4>
        <span className={`ml-auto text-xs px-2 py-1 rounded ${getStatusColor(summary.patient_status)}`}>
          {summary.patient_status}
        </span>
        <span className={`text-xs px-2 py-1 rounded ${getUrgencyColor(summary.urgency)}`}>
          {summary.urgency}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label>
          <textarea
            value={summary.chief_complaint}
            onChange={(e) => onUpdate({ ...summary, chief_complaint: e.target.value })}
            className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Summary</label>
          <textarea
            value={summary.diagnosis_summary}
            onChange={(e) => onUpdate({ ...summary, diagnosis_summary: e.target.value })}
            className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Plan</label>
          <textarea
            value={summary.treatment_plan}
            onChange={(e) => onUpdate({ ...summary, treatment_plan: e.target.value })}
            className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Plan</label>
          <textarea
            value={summary.follow_up_plan}
            onChange={(e) => onUpdate({ ...summary, follow_up_plan: e.target.value })}
            className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
        </div>
      </div>
    </div>
  );
};

export default ClinicalSummary;
