import React from 'react';
import { SelectedMedicine } from '../types';

interface SelectedMedicinesListProps {
  medicines: SelectedMedicine[];
  onUpdate: (medicine: SelectedMedicine) => void;
  onRemove: (id: string) => void;
}

export const SelectedMedicinesList: React.FC<SelectedMedicinesListProps> = ({
  medicines,
  onUpdate,
  onRemove,
}) => {
  if (medicines.length === 0) return null;

  return (
    <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-green-600 text-xl">💊</span>
        <h4 className="font-semibold text-green-800">Prescribed Medicines ({medicines.length})</h4>
      </div>

      <div className="space-y-3">
        {medicines.map((medicine) => (
          <MedicineItem
            key={medicine.id}
            medicine={medicine}
            onUpdate={onUpdate}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  );
};

const MedicineItem: React.FC<{
  medicine: SelectedMedicine;
  onUpdate: (medicine: SelectedMedicine) => void;
  onRemove: (id: string) => void;
}> = ({ medicine, onUpdate, onRemove }) => {
  const [isEditing, setIsEditing] = React.useState(false);

  const handleFieldChange = (field: keyof SelectedMedicine, value: any) => {
    onUpdate({ ...medicine, [field]: value });
  };

  return (
    <div className="p-3 bg-white rounded-lg border border-green-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h5 className="font-semibold text-gray-800">{medicine.label}</h5>
          <span className="text-sm text-gray-500 ml-2">({medicine.category})</span>
          {medicine.is_prn && (
            <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">PRN</span>
          )}
        </div>
        <button
          onClick={() => onRemove(medicine.id)}
          className="text-gray-400 hover:text-red-600"
        >
          ×
        </button>
      </div>

      {isEditing ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Dosage</label>
            <input
              type="text"
              value={medicine.dosage}
              onChange={(e) => handleFieldChange('dosage', e.target.value)}
              className="w-full p-2 text-sm border rounded"
              placeholder="e.g., 10mg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Frequency</label>
            <input
              type="text"
              value={medicine.frequency}
              onChange={(e) => handleFieldChange('frequency', e.target.value)}
              className="w-full p-2 text-sm border rounded"
              placeholder="e.g., once daily"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Duration</label>
            <input
              type="text"
              value={medicine.duration}
              onChange={(e) => handleFieldChange('duration', e.target.value)}
              className="w-full p-2 text-sm border rounded"
              placeholder="e.g., 30 days"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Route</label>
            <select
              value={medicine.route}
              onChange={(e) => handleFieldChange('route', e.target.value)}
              className="w-full p-2 text-sm border rounded"
            >
              <option value="oral">Oral</option>
              <option value="topical">Topical</option>
              <option value="inhalation">Inhalation</option>
              <option value="injection">Injection</option>
              <option value="sublingual">Sublingual</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Quantity</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={medicine.quantity ?? ''}
              onKeyDown={(e) => {
                const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End', 'Escape', 'Enter'];
                if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
                if (!/^\d$/.test(e.key)) {
                  e.preventDefault();
                  return;
                }
                const currentVal = String(medicine.quantity ?? '');
                const target = e.currentTarget;
                const isSelected = target.selectionStart !== null && target.selectionStart !== target.selectionEnd;
                if (!isSelected && currentVal.length >= 3) {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 3);
                handleFieldChange('quantity', val ? parseInt(val, 10) : '');
              }}
              className="w-full p-2 text-sm border rounded"
              placeholder="e.g., 30"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">PRN?</label>
            <select
              value={medicine.is_prn ? 'yes' : 'no'}
              onChange={(e) => handleFieldChange('is_prn', e.target.value === 'yes')}
              className="w-full p-2 text-sm border rounded"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="bg-gray-100 px-2 py-1 rounded">
              {medicine.dosage} {medicine.frequency}
            </span>
            <span className="bg-gray-100 px-2 py-1 rounded">{medicine.route}</span>
            <span className="bg-gray-100 px-2 py-1 rounded">
              Qty: {medicine.quantity}
            </span>
            <span className="bg-gray-100 px-2 py-1 rounded">{medicine.duration}</span>
          </div>

          {medicine.instructions && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Instructions:</span> {medicine.instructions}
            </p>
          )}

          {medicine.is_prn && medicine.prn_reason && (
            <p className="text-sm text-blue-600">
              <span className="font-medium">PRN Reason:</span> {medicine.prn_reason}
            </p>
          )}
        </div>
      )}

      {/* Instructions field */}
      <div className="mt-3">
        <label className="block text-xs font-medium text-gray-700 mb-1">Instructions</label>
        <textarea
          value={medicine.instructions}
          onChange={(e) => handleFieldChange('instructions', e.target.value)}
          className="w-full p-2 text-sm border rounded resize-none"
          rows={2}
          placeholder="Special instructions for patient..."
        />
      </div>

      <button
        onClick={() => setIsEditing(!isEditing)}
        className="mt-2 text-xs text-blue-600 hover:text-blue-800"
      >
        {isEditing ? 'Done' : 'Edit Details'}
      </button>
    </div>
  );
};

export default SelectedMedicinesList;
