
import React, { useState, useEffect } from 'react';
import { Search, Camera, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PictureSearch from './PictureSearch';
import { useAuthGuard } from '@/hooks/useAuthGuard';

interface GlassNavbarProps {
  onSearch?: (query: string) => void;
  showSearch?: boolean;
}

const GlassNavbar = ({ onSearch, showSearch = true }: GlassNavbarProps) => {
  const { requireAuth } = useAuthGuard();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPictureSearch, setShowPictureSearch] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < 10) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down - hide the search bar
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling up - show the search bar
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  if (!showSearch) return null;

  return (
    <>
      <div
        className={`fixed top-0 md:top-20 left-0 right-0 z-40 transition-all duration-300 ${
          isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-md mx-auto">
          <div className="glass-navbar border-b border-white/30 shadow-lg">
            <div className="p-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-bidbreed-purple/60 h-4 w-4" />
                  <Input
                    type="text"
                    placeholder="Search pets, breeders, auctions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 bg-white/60 border-bidbreed-purple/20 focus:bg-white/90 focus:border-bidbreed-purple transition-all duration-200 rounded-xl"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => requireAuth(() => setShowPictureSearch(true), "use picture search")}
                  className="bg-white/60 border-bidbreed-purple/20 hover:bg-bidbreed-purple hover:text-white hover:border-bidbreed-purple transition-all duration-200 rounded-xl"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced spacer to prevent content jump - responsive height */}
      <div className="h-20 md:h-32" />

      {showPictureSearch && (
        <PictureSearch
          onClose={() => setShowPictureSearch(false)}
          onSearch={(results) => {
            console.log('Picture search results:', results);
            setShowPictureSearch(false);
          }}
        />
      )}
    </>
  );
};

export default GlassNavbar;
