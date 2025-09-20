import React, { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';

interface SearchFiltersProps {
  onSearch: (filters: {
    search?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }) => void;
  onClear: () => void;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({ onSearch, onClear }) => {
  const [filters, setFilters] = useState({
    search: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSearch = () => {
    const activeFilters = Object.entries(filters).reduce((acc, [key, value]) => {
      if (value.trim()) {
        acc[key as keyof typeof filters] = value.trim();
      }
      return acc;
    }, {} as any);
    
    onSearch(activeFilters);
  };

  const handleClear = () => {
    setFilters({
      search: '',
      city: '',
      state: '',
      pincode: '',
    });
    setShowAdvanced(false);
    onClear();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const hasActiveFilters = Object.values(filters).some(value => value.trim());

  return (
    <div className="bg-white/80 backdrop-blur-md p-8 rounded-2xl shadow-xl border border-white/50">
      <div className="flex flex-col space-y-4">
        {/* Main search */}
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search customers by name, email, or phone..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              onKeyPress={handleKeyPress}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm text-gray-900 placeholder-gray-500 shadow-sm"
            />
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center px-5 py-3 text-gray-700 border border-gray-300 rounded-xl hover:bg-white/80 hover:shadow-md transition-all duration-200 backdrop-blur-sm"
            >
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </button>
            
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 font-medium"
            >
              Search
            </button>
            
            {hasActiveFilters && (
              <button
                onClick={handleClear}
                className="flex items-center px-5 py-3 text-gray-700 border border-gray-300 rounded-xl hover:bg-white/80 hover:shadow-md transition-all duration-200 backdrop-blur-sm"
              >
                <X className="h-5 w-5 mr-1" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Advanced filters */}
        {showAdvanced && (
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Advanced Address Filters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input
                  type="text"
                  placeholder="Enter city"
                  value={filters.city}
                  onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
                  onKeyPress={handleKeyPress}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm text-gray-900 placeholder-gray-500 shadow-sm"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                <input
                  type="text"
                  placeholder="Enter state"
                  value={filters.state}
                  onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value }))}
                  onKeyPress={handleKeyPress}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm text-gray-900 placeholder-gray-500 shadow-sm"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                <input
                  type="text"
                  placeholder="Enter pincode"
                  value={filters.pincode}
                  onChange={(e) => setFilters(prev => ({ ...prev, pincode: e.target.value }))}
                  onKeyPress={handleKeyPress}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm text-gray-900 placeholder-gray-500 shadow-sm"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchFilters;