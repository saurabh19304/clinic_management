import React, { useState, useEffect } from 'react';
import { searchMedicines } from '../api';

interface MedicineSearchProps {
  onAdd: (medicine: any) => void;
  selectedMedicineIds: string[];
}

export const MedicineSearch: React.FC<MedicineSearchProps> = ({
  onAdd,
  selectedMedicineIds,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const performSearch = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      try {
        // This would use the doctorId from context
        const searchResults = await searchMedicines('doctor123', query);
        setResults(searchResults);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleAddMedicine = (medicine: any) => {
    onAdd(medicine);
    setQuery('');
    setResults([]);
  };

  return (
    <div className="mb-6" style={{ position: 'relative', zIndex: 9999 }}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Search Medicines
      </label>
      <div className="relative" style={{ position: 'relative', zIndex: 10000 }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type medicine name..."
          className="w-full p-3 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="mt-2 bg-white border rounded-lg shadow-lg max-h-80 overflow-y-auto" style={{ position: 'absolute', zIndex: 10001, top: '100%', left: 0, right: 0 }}>
          {results.map((medicine, idx) => {
            const isSelected = selectedMedicineIds.includes(medicine.id);
            return (
              <div
                key={medicine.id}
                className={`p-3 border-b hover:bg-blue-100 cursor-pointer flex items-center justify-between ${
                  isSelected ? 'bg-gray-100' : (idx === 0 ? 'bg-blue-50' : '')
                }`}
                onClick={() => !isSelected && handleAddMedicine(medicine)}
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-800">{medicine.label}</div>
                  <div className="text-sm text-gray-500">
                    {medicine.generic_name} • {medicine.category}
                  </div>
                </div>
                {isSelected ? (
                  <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                    Already Added
                  </span>
                ) : (
                  <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
                    Add
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MedicineSearch;
