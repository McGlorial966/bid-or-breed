
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-bidbreed-dark-text text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-bidbreed-purple flex items-center justify-center">
                <span className="text-white font-bold text-lg">B&B</span>
              </div>
              <span className="text-2xl font-bold text-white">Bid & Breed</span>
            </div>
            <p className="text-gray-300 mb-4">
              The premier digital platform for breeders, farmers, and animal enthusiasts.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Home</Link></li>
              <li><Link to="/auctions" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Auctions</Link></li>
              <li><Link to="/animals" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Animals</Link></li>
              <li><Link to="/community" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Community</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li><Link to="/resources" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Breeding Guides</Link></li>
              <li><Link to="/resources" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Health Tips</Link></li>
              <li><Link to="/resources" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Market Insights</Link></li>
              <li><Link to="/resources" className="text-gray-300 hover:text-bidbreed-purple transition-colors">Educational Videos</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-2 text-gray-300">
              <li>Email: support@bidandbreed.com</li>
              <li>Phone: (123) 456-7890</li>
              <li>Address: 123 Breeding Lane, Farmville, TX 12345</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between">
          <p className="text-gray-400">© 2025 Bid & Breed. All rights reserved.</p>
          <div className="space-x-4 mt-4 md:mt-0">
            <Link to="/terms" className="text-gray-400 hover:text-bidbreed-purple transition-colors">Terms of Service</Link>
            <Link to="/privacy" className="text-gray-400 hover:text-bidbreed-purple transition-colors">Privacy Policy</Link>
            <Link to="/cookies" className="text-gray-400 hover:text-bidbreed-purple transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
