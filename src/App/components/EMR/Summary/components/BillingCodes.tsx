import React from 'react';
import { BillingCode } from '../types';

interface BillingCodesProps {
  codes: BillingCode[];
  onUpdate: (codes: BillingCode[]) => void;
  isGenerating?: boolean;
}

export const BillingCodes: React.FC<BillingCodesProps> = ({
  codes,
  onUpdate,
  isGenerating = false,
}) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'diagnosis': return 'bg-blue-100 text-blue-800';
      case 'procedure': return 'bg-green-100 text-green-800';
      case 'consultation': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalPoints = codes.reduce((sum, code) => sum + code.points, 0);
  const billableCodes = codes.filter(code => code.is_billable);

  return (
    <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-green-600 text-xl">💰</span>
        <h4 className="font-semibold text-green-800">Billing Codes</h4>
        <span className="ml-auto text-sm text-green-600">
          Total Points: {totalPoints}
        </span>
      </div>

      {isGenerating ? (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin h-5 w-5 border-2 border-green-500 border-t-transparent rounded-full"></div>
          <span className="ml-2 text-green-600">Generating billing codes...</span>
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-4">
            {codes.map((code) => (
              <div key={code.code} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800">{code.code}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${getCategoryColor(code.category)}`}>
                      {code.category}
                    </span>
                    {!code.is_billable && (
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                        Non-billable
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{code.description}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-green-600">{code.points} pts</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">
              {billableCodes.length} of {codes.length} codes billable
            </span>
            <button
              onClick={() => {
                // This would trigger regeneration
                console.log('Regenerate billing codes');
              }}
              className="text-green-600 hover:text-green-800"
            >
              Regenerate
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default BillingCodes;
