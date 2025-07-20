
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { type AccountType } from '@/context/AuthContext';
import { Users, Gavel, Heart, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface AccountTypeSelectorProps {
  selectedType: AccountType;
  onSelectType: (type: AccountType) => void;
}

const AccountTypeSelector = ({ selectedType, onSelectType }: AccountTypeSelectorProps) => {
  const { profile } = useAuth();
  const accountTypes = [
    {
      id: 'general_user' as AccountType,
      title: 'General User',
      description: 'Browse and connect with breeders, access community features',
      icon: Users,
      features: ['Browse animal listings', 'Contact breeders', 'Community access', 'Basic messaging']
    },
    {
      id: 'bidder' as AccountType,
      title: 'Professional Bidder',
      description: 'Participate in auctions and premium marketplace features',
      icon: Gavel,
      features: ['Auction participation', 'Premium listings access', 'Advanced search filters', 'Priority support']
    },
    {
      id: 'breeder' as AccountType,
      title: 'Certified Breeder',
      description: 'List animals, manage breeding operations, and sell to bidders',
      icon: Heart,
      features: ['List animals for sale', 'Auction hosting', 'Breeder verification', 'Business profile']
    },
    {
      id: 'admin' as AccountType,
      title: 'Administrator',
      description: 'Platform administration and user management',
      icon: Shield,
      features: ['User management', 'Platform administration', 'System oversight', 'Full access']
    }
  ];

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold mb-2">Choose Your Account Type</h3>
        <p className="text-gray-600">Select the type that best describes how you plan to use Bid & Breed</p>
      </div>

      <RadioGroup value={selectedType} onValueChange={onSelectType} className="space-y-4">
        {accountTypes.filter(type => 
          type.id !== 'admin' || profile?.email === 'mcgthegreat@gmail.com'
        ).map((type) => {
          const Icon = type.icon;
          return (
            <div key={type.id} className="relative">
              <RadioGroupItem
                value={type.id}
                id={type.id}
                className="peer sr-only"
              />
              <Label
                htmlFor={type.id}
                className="flex cursor-pointer"
              >
                <Card className="flex-1 transition-all duration-200 hover:shadow-md peer-checked:ring-2 peer-checked:ring-[#36A668] peer-checked:border-[#36A668]">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-[#36A668]/10 rounded-lg flex items-center justify-center">
                          <Icon className="w-6 h-6 text-[#36A668]" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-lg font-semibold text-gray-900">{type.title}</h4>
                          <div className="w-4 h-4 border-2 border-gray-300 rounded-full peer-checked:border-[#36A668] peer-checked:bg-[#36A668] flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100"></div>
                          </div>
                        </div>
                        <p className="text-gray-600 mb-3">{type.description}</p>
                        <div className="space-y-1">
                          {type.features.map((feature, index) => (
                            <div key={index} className="flex items-center text-sm text-gray-500">
                              <span className="w-1.5 h-1.5 bg-[#36A668] rounded-full mr-2"></span>
                              {feature}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Label>
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
};

export default AccountTypeSelector;
