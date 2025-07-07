
import React, { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface Currency {
  code: string;
  symbol: string;
  name: string;
}

interface ExchangeRate {
  base_currency: string;
  target_currency: string;
  rate: number;
}

interface CurrencySelectorProps {
  amount: number;
  onCurrencyChange?: (currency: string) => void;
}

const currencies: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' }
];

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ amount, onCurrencyChange }) => {
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [convertedAmount, setConvertedAmount] = useState(amount);
  const { user } = useAuth();

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  useEffect(() => {
    convertAmount();
  }, [amount, selectedCurrency, exchangeRates]);

  const fetchExchangeRates = async () => {
    try {
      const { data, error } = await supabase
        .from('exchange_rates')
        .select('*');

      if (error) throw error;
      setExchangeRates(data || []);
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
    }
  };

  const convertAmount = () => {
    if (selectedCurrency === 'USD') {
      setConvertedAmount(amount);
      return;
    }

    const rate = exchangeRates.find(r => 
      r.base_currency === 'USD' && r.target_currency === selectedCurrency
    );

    if (rate) {
      setConvertedAmount(amount * rate.rate);
    } else {
      setConvertedAmount(amount);
    }
  };

  const handleCurrencySelect = async (currencyCode: string) => {
    setSelectedCurrency(currencyCode);
    
    // Update user preference if logged in
    if (user) {
      try {
        await supabase
          .from('profiles')
          .update({ preferred_currency: currencyCode })
          .eq('id', user.id);
      } catch (error) {
        console.error('Error updating currency preference:', error);
      }
    }

    onCurrencyChange?.(currencyCode);
  };

  const selectedCurrencyData = currencies.find(c => c.code === selectedCurrency) || currencies[0];

  const formatAmount = (value: number, currency: Currency) => {
    if (currency.code === 'JPY') {
      return `${currency.symbol}${Math.round(value).toLocaleString()}`;
    }
    return `${currency.symbol}${value.toFixed(2)}`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="p-0 h-auto font-bold text-inherit hover:bg-transparent"
        >
          <span className="text-3xl">
            {formatAmount(convertedAmount, selectedCurrencyData)}
          </span>
          <ChevronDown className="h-4 w-4 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="start" className="w-64">
        <div className="p-2 border-b">
          <p className="text-sm font-medium">Select Currency</p>
        </div>
        
        {currencies.map((currency) => {
          const rate = exchangeRates.find(r => 
            r.base_currency === 'USD' && r.target_currency === currency.code
          );
          const convertedValue = currency.code === 'USD' ? amount : amount * (rate?.rate || 1);
          
          return (
            <DropdownMenuItem
              key={currency.code}
              onClick={() => handleCurrencySelect(currency.code)}
              className={`flex justify-between items-center ${
                selectedCurrency === currency.code ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-center">
                <span className="font-medium mr-2">{currency.symbol}</span>
                <div>
                  <p className="font-medium">{currency.code}</p>
                  <p className="text-xs text-gray-500">{currency.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">
                  {formatAmount(convertedValue, currency)}
                </p>
                {rate && (
                  <p className="text-xs text-gray-500">
                    1 USD = {rate.rate.toFixed(4)} {currency.code}
                  </p>
                )}
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CurrencySelector;
