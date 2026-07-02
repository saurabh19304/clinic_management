import React from 'react';
import { BodySystem, FindingItem, SelectedFinding } from '../types';

interface SystemCardProps {
  system: BodySystem;
  selectedFindings: SelectedFinding[];
  onFindingToggle: (finding: FindingItem, systemName: string) => void;
  onDescriptionAdd: (findingId: string, description: string) => void;
  isPriority?: boolean;
}

export const SystemCard: React.FC<SystemCardProps> = ({
  system,
  selectedFindings,
  onFindingToggle,
  onDescriptionAdd,
  isPriority,
}) => {
  const selectedInSystem = selectedFindings.filter((f) => f.system === system.name);
  const abnormalCount = selectedInSystem.filter((f) => f.is_abnormal).length;

  return (
    <div className={`p-4 rounded-lg border-2 ${isPriority ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-semibold text-gray-800 flex items-center gap-2">
          {system.icon && <span>{system.icon}</span>}
          {system.name}
        </h4>
        {abnormalCount > 0 && (
          <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
            {abnormalCount} abnormal
          </span>
        )}
        {isPriority && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Focus Area</span>}
      </div>

      <div className="space-y-2">
        {system.findings.map((finding) => {
          const isSelected = selectedFindings.some((f) => f.id === finding.id);
          const selectedFinding = selectedFindings.find((f) => f.id === finding.id);

          return (
            <div key={finding.id} className="border rounded p-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onFindingToggle(finding, system.name)}
                    className="w-4 h-4"
                  />
                  <span className={`text-sm ${finding.is_abnormal ? 'text-red-600 font-medium' : ''}`}>
                    {finding.label}
                  </span>
                </label>
                {finding.severity_indicator === 'red' && <span className="text-red-500">🔴</span>}
                {finding.severity_indicator === 'yellow' && <span className="text-yellow-500">🟡</span>}
                {finding.severity_indicator === 'green' && <span className="text-green-500">🟢</span>}
              </div>

              {/* Description input for selected abnormal findings */}
              {isSelected && finding.requires_detail && (
                <div className="mt-2 ml-6">
                  <input
                    type="text"
                    value={selectedFinding?.custom_description || ''}
                    onChange={(e) => onDescriptionAdd(finding.id, e.target.value)}
                    placeholder="Add description..."
                    className="w-full p-1 text-sm border rounded"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SystemCard;
