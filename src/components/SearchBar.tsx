
import React from 'react';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

const SearchBar = () => {
  return (
    <div className="bg-white shadow-md px-4 py-4 sticky top-0 z-40">
      <div className="max-w-sm mx-auto">
        <div className="bg-white rounded-lg border p-4">
          <div className="space-y-3">
            <div>
              <label htmlFor="search" className="block text-xs font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <input
                  type="text"
                  id="search"
                  placeholder="Search animals or auctions..."
                  className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-bidbreed-purple text-sm"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="type" className="block text-xs font-medium text-gray-700 mb-1">Animal Type</label>
                <select
                  id="type"
                  className="w-full py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-bidbreed-purple text-sm"
                >
                  <option value="">All Types</option>
                  <option value="dog">Dogs</option>
                  <option value="cattle">Cattle</option>
                  <option value="goat">Goats</option>
                  <option value="sheep">Sheep</option>
                </select>
              </div>
              <div>
                <label htmlFor="action" className="block text-xs font-medium text-gray-700 mb-1">Action</label>
                <div className="h-[34px] flex items-end">
                  <Button className="w-full bg-bidbreed-purple hover:bg-bidbreed-deep-purple text-sm py-1.5">
                    Search
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
