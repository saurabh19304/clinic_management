import React from 'react';
import { DifferentialDiagnosis, SelectedDiagnosis } from '../types';

interface DifferentialDiagnosisPanelProps {
  differentials: DifferentialDiagnosis[];
  onSelectPrimary: (diagnosis: SelectedDiagnosis) => void;
  onReject: (rank: number) => void;
}

export const DifferentialDiagnosisPanel: React.FC<DifferentialDiagnosisPanelProps> = ({
  differentials,
  onSelectPrimary,
  onReject,
}) => {
  if (differentials.length === 0) return null;

  return (
    <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-purple-600 text-xl">📊</span>
        <h4 className="font-semibold text-purple-800">Differential Diagnosis Analysis</h4>
      </div>

      <div className="space-y-3">
        {differentials.map((diff) => (
          <div
            key={diff.rank}
            className="p-3 bg-white rounded-lg border border-purple-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-purple-700">#{diff.rank}</span>
                  <span className="font-semibold text-gray-800">{diff.diagnosis.label}</span>
                  {diff.diagnosis.icd10_code && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      {diff.diagnosis.icd10_code}
                    </span>
                  )}
                </div>

                <div className="mt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Probability:</span>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-[200px]">
                      <div
                        className={`h-full rounded-full ${
                          diff.probability > 0.7
                            ? 'bg-green-500'
                            : diff.probability > 0.4
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${diff.probability * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{(diff.probability * 100).toFixed(0)}%</span>
                  </div>
                </div>

                {diff.supporting_factors.length > 0 && (
                  <div className="mt-2">
                    <span className="text-xs font-medium text-green-600">Supporting:</span>
                    <ul className="text-xs text-gray-500 list-disc ml-4">
                      {diff.supporting_factors.slice(0, 2).map((factor, i) => (
                        <li key={i}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {diff.tests_to_confirm.length > 0 && (
                  <div className="mt-2 text-xs text-blue-600">
                    Tests to confirm: {diff.tests_to_confirm.join(', ')}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 ml-3">
                <button
                  onClick={() => onSelectPrimary(diff.diagnosis)}
                  className="px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700"
                >
                  Set Primary
                </button>
                <button
                  onClick={() => onReject(diff.rank)}
                  className="px-3 py-1 bg-white border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DifferentialDiagnosisPanel;
