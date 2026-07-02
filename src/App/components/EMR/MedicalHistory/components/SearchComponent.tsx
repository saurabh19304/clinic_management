import React, { useState } from 'react';
import { SearchResult } from '../types';

interface SearchComponentProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  results: SearchResult[];
  isLoading: boolean;
  placeholder?: string;
  onResultSelect: (result: SearchResult) => void;
}

export const SearchComponent: React.FC<SearchComponentProps> = ({
  value,
  onChange,
  onSearch,
  results,
  isLoading,
  placeholder = 'Search...',
  onResultSelect,
}) => {
  const [showResults, setShowResults] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    onSearch(newValue);
    setShowResults(newValue.length > 0);
  };

  const handleResultClick = (result: SearchResult) => {
    onResultSelect(result);
    onChange('');
    setShowResults(false);
  };

  return (
    <div className="relative mb-4">
      <svg 
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
        style={{ width: '16px', height: '16px', minWidth: '16px', minHeight: '16px', maxWidth: '16px', maxHeight: '16px' }}
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 placeholder-gray-400 focus:outline-none focus:border-blue-400"
      />
      {isLoading && (
        <span className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <svg className="w-4 h-4 text-gray-400 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        </span>
      )}

      {showResults && results.length > 0 && (
        <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto">
          {results.map((result) => (
            <button
              key={result.id}
              onClick={() => handleResultClick(result)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
            >
              <div className="font-medium text-gray-800">{result.label}</div>
              <div className="text-sm text-gray-500">
                {result.category} • {result.context_reason}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
