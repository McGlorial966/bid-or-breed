
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import FileUpload from '@/components/FileUpload';

interface BidderVerificationData {
  businessName: string;
  businessRegistrationNumber: string;
  taxId: string;
  businessAddress: string;
  bankingDetails: {
    accountHolder: string;
    bankName: string;
    accountNumber: string;
    routingNumber: string;
  };
  documents: {
    businessRegistration?: File;
    taxCertificate?: File;
    bankStatement?: File;
    idDocument?: File;
  };
}

interface BidderVerificationFormProps {
  data: BidderVerificationData;
  onChange: (data: BidderVerificationData) => void;
}

const BidderVerificationForm: React.FC<BidderVerificationFormProps> = ({ data, onChange }) => {
  const handleFileUpload = (file: File, type: string) => {
    onChange({
      ...data,
      documents: {
        ...data.documents,
        [type]: file
      }
    });
  };

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('banking.')) {
      const bankingField = field.split('.')[1];
      onChange({
        ...data,
        bankingDetails: {
          ...data.bankingDetails,
          [bankingField]: value
        }
      });
    } else {
      onChange({
        ...data,
        [field]: value
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Business Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name *</Label>
              <Input
                id="businessName"
                value={data.businessName}
                onChange={(e) => handleInputChange('businessName', e.target.value)}
                placeholder="Enter your business name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="businessReg">Business Registration Number *</Label>
              <Input
                id="businessReg"
                value={data.businessRegistrationNumber}
                onChange={(e) => handleInputChange('businessRegistrationNumber', e.target.value)}
                placeholder="Enter registration number"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="taxId">Tax ID/EIN *</Label>
            <Input
              id="taxId"
              value={data.taxId}
              onChange={(e) => handleInputChange('taxId', e.target.value)}
              placeholder="Enter your tax identification number"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessAddress">Business Address *</Label>
            <Textarea
              id="businessAddress"
              value={data.businessAddress}
              onChange={(e) => handleInputChange('businessAddress', e.target.value)}
              placeholder="Enter your complete business address"
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Banking Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="accountHolder">Account Holder Name *</Label>
              <Input
                id="accountHolder"
                value={data.bankingDetails.accountHolder}
                onChange={(e) => handleInputChange('banking.accountHolder', e.target.value)}
                placeholder="Account holder name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name *</Label>
              <Input
                id="bankName"
                value={data.bankingDetails.bankName}
                onChange={(e) => handleInputChange('banking.bankName', e.target.value)}
                placeholder="Bank name"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number *</Label>
              <Input
                id="accountNumber"
                value={data.bankingDetails.accountNumber}
                onChange={(e) => handleInputChange('banking.accountNumber', e.target.value)}
                placeholder="Account number"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="routingNumber">Routing Number *</Label>
              <Input
                id="routingNumber"
                value={data.bankingDetails.routingNumber}
                onChange={(e) => handleInputChange('banking.routingNumber', e.target.value)}
                placeholder="Routing number"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Required Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Business Registration Certificate *</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="businessRegistration"
                existingFile={data.documents.businessRegistration?.name}
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Tax Certificate *</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="taxCertificate"
                existingFile={data.documents.taxCertificate?.name}
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Bank Statement (Last 3 months) *</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="bankStatement"
                existingFile={data.documents.bankStatement?.name}
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Government-issued ID *</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="idDocument"
                existingFile={data.documents.idDocument?.name}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BidderVerificationForm;
