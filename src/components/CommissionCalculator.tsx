import React, { useState } from 'react';
import { Calculator, TrendingUp, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

const CommissionCalculator = () => {
  const [saleAmount, setSaleAmount] = useState<string>('');
  const [commissionRate] = useState(10); // Fixed 10% commission rate

  const calculateCommission = () => {
    const amount = parseFloat(saleAmount) || 0;
    const commission = amount * (commissionRate / 100);
    const netEarnings = amount - commission;
    
    return {
      grossSale: amount,
      commission,
      netEarnings
    };
  };

  const { grossSale, commission, netEarnings } = calculateCommission();

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-900">
          <Calculator className="h-5 w-5" />
          Commission Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="sale-amount" className="text-blue-800">
            Sale Amount ($)
          </Label>
          <Input
            id="sale-amount"
            type="number"
            step="0.01"
            min="0"
            value={saleAmount}
            onChange={(e) => setSaleAmount(e.target.value)}
            placeholder="Enter sale amount"
            className="border-blue-300 focus:border-blue-500"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-200">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-medium text-sm">Gross Sale</span>
            </div>
            <span className="font-bold text-green-700">
              ${grossSale.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-200">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-red-600" />
              <span className="font-medium text-sm">Commission ({commissionRate}%)</span>
            </div>
            <span className="font-bold text-red-700">
              -${commission.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-blue-100 rounded-lg border border-blue-300">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-sm">Net Earnings</span>
            </div>
            <span className="font-bold text-blue-700 text-lg">
              ${netEarnings.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-blue-200">
          <div className="flex items-center justify-between text-xs text-blue-700">
            <span>Commission Rate</span>
            <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
              {commissionRate}% Fixed
            </Badge>
          </div>
          <p className="text-xs text-blue-600 mt-2">
            All sales on BidBreed include a {commissionRate}% platform commission to maintain our secure marketplace.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommissionCalculator;