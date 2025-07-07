
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Crown, Briefcase, Check } from 'lucide-react';
import PayPalSubscriptionButton from './PayPalSubscriptionButton';

type AccountType = 'general_user' | 'bidder' | 'breeder';

interface AccountTypeSelectorProps {
  selectedType: AccountType;
  onSelectType: (type: AccountType) => void;
}

const AccountTypeSelector: React.FC<AccountTypeSelectorProps> = ({
  selectedType,
  onSelectType,
}) => {
  const handlePayPalSuccess = (subscriptionId: string) => {
    console.log('PayPal subscription successful:', subscriptionId);
    // Handle successful subscription
  };

  const accountTypes = [
    {
      type: 'general_user' as AccountType,
      title: 'General User',
      icon: <Users className="w-6 h-6" />,
      description: 'Browse pets, make bids, and connect with breeders',
      features: [
        'Browse animal listings',
        'Participate in auctions',
        'Connect with breeders',
        'Basic messaging',
      ],
      price: 'Free',
      color: 'bg-gray-100 text-gray-800',
    },
    {
      type: 'bidder' as AccountType,
      title: 'Professional Bidder',
      icon: <Briefcase className="w-6 h-6" />,
      description: 'For auction houses, pet stores, and professional buyers',
      features: [
        'All general user features',
        'Create auction listings',
        'Advanced bidding tools',
        'Business analytics',
        'Priority support',
      ],
      price: '$100/month',
      color: 'bg-blue-100 text-blue-800',
    },
    {
      type: 'breeder' as AccountType,
      title: 'Breeder',
      icon: <Crown className="w-6 h-6" />,
      description: 'For registered and unregistered breeders',
      features: [
        'List animals for sale',
        'Manage breeding records',
        'Verification badges',
        'Professional profile',
        '10% Commission on Sales (Pay As You Earn)',
      ],
      price: '10% Commission',
      color: 'bg-green-100 text-green-800',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {accountTypes.map((account) => (
        <Card
          key={account.type}
          className={`cursor-pointer transition-all duration-200 ${
            selectedType === account.type
              ? 'ring-2 ring-bidbreed-purple border-bidbreed-purple'
              : 'hover:shadow-md'
          }`}
          onClick={() => onSelectType(account.type)}
        >
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center items-center space-x-2 mb-2">
              {account.icon}
              {selectedType === account.type && (
                <Check className="w-5 h-5 text-bidbreed-purple" />
              )}
            </div>
            <CardTitle className="text-lg">{account.title}</CardTitle>
            <Badge className={account.color}>{account.price}</Badge>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <CardDescription className="mb-4">
              {account.description}
            </CardDescription>
            <ul className="text-sm space-y-1 text-left mb-4">
              {account.features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            
            {account.type === 'bidder' && selectedType === 'bidder' && (
              <div className="mt-4">
                <PayPalSubscriptionButton 
                  onSuccess={handlePayPalSuccess}
                />
              </div>
            )}
            
            {account.type === 'breeder' && selectedType === 'breeder' && (
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-sm text-green-800 font-medium">
                  Commission Calculator Example:
                </p>
                <p className="text-xs text-green-700 mt-1">
                  Sale: $1,000 → Commission: $100 → You keep: $900
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default AccountTypeSelector;
