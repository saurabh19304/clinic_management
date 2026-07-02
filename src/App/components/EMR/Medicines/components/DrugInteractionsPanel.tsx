import React from 'react';
import { DrugInteraction } from '../types';

interface DrugInteractionsPanelProps {
  interactions: DrugInteraction[];
}

export const DrugInteractionsPanel: React.FC<DrugInteractionsPanelProps> = ({
  interactions,
}) => {
  if (interactions.length === 0) return null;

  const critical = interactions.filter((i) => i.severity === 'critical');
  const high = interactions.filter((i) => i.severity === 'high');
  const moderate = interactions.filter((i) => i.severity === 'moderate');

  return (
    <div className="mb-6 space-y-2">
      {critical.map((interaction) => (
        <div key={`${interaction.medicine1}-${interaction.medicine2}`} className="p-4 bg-red-100 border-l-4 border-red-600 rounded-lg">
          <div className="flex items-start">
            <span className="text-red-600 text-2xl mr-3">🚨</span>
            <div className="flex-1">
              <h4 className="font-bold text-red-800">CRITICAL INTERACTION</h4>
              <p className="text-red-700 mt-1">
                {interaction.medicine1} + {interaction.medicine2}
              </p>
              <p className="text-red-600 text-sm mt-2">{interaction.description}</p>
              <p className="text-red-600 text-sm font-medium mt-2">
                Recommendation: {interaction.recommendation}
              </p>
            </div>
          </div>
        </div>
      ))}

      {high.map((interaction) => (
        <div key={`${interaction.medicine1}-${interaction.medicine2}`} className="p-3 bg-orange-100 border-l-4 border-orange-600 rounded-lg">
          <div className="flex items-start">
            <span className="text-orange-600 text-xl mr-2">⚠️</span>
            <div className="flex-1">
              <h4 className="font-semibold text-orange-800">High-Risk Interaction</h4>
              <p className="text-orange-700 text-sm">
                {interaction.medicine1} + {interaction.medicine2}
              </p>
              <p className="text-orange-600 text-xs mt-1">{interaction.description}</p>
            </div>
          </div>
        </div>
      ))}

      {moderate.map((interaction) => (
        <div key={`${interaction.medicine1}-${interaction.medicine2}`} className="p-2 bg-yellow-100 border-l-4 border-yellow-500 rounded">
          <div className="flex items-center">
            <span className="text-yellow-600 mr-2">💡</span>
            <span className="text-sm text-yellow-800">
              {interaction.medicine1} + {interaction.medicine2}: {interaction.description}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DrugInteractionsPanel;
