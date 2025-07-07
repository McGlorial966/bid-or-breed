
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color?: string;
}

const FeatureCard = ({ 
  icon, 
  title, 
  description, 
  color = "bg-bidbreed-purple"
}: FeatureCardProps) => {
  return (
    <div className="flex flex-col items-start p-6 bg-white rounded-lg shadow-md transition-transform hover:scale-[1.02]">
      <div className={`${color} p-3 rounded-full text-white mb-4`}>
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3 text-bidbreed-dark-text">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

export default FeatureCard;
