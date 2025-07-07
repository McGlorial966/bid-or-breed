
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import FileUpload from '@/components/FileUpload';

interface BreederVerificationData {
  breedingLicenseNumber: string;
  facilityAddress: string;
  yearsOfExperience: number;
  specialization: string[];
  insurancePolicyNumber: string;
  documents: {
    breedingLicense?: File;
    facilityInspection?: File;
    veterinaryRecords?: File;
    insuranceDocument?: File;
    idDocument?: File;
    facilityPhotos?: File;
  };
}

interface BreederVerificationFormProps {
  data: BreederVerificationData;
  onChange: (data: BreederVerificationData) => void;
}

const SPECIALIZATIONS = [
  'Dogs', 'Cats', 'Birds', 'Horses', 'Reptiles', 'Fish', 'Small Mammals', 'Farm Animals'
];

const BreederVerificationForm: React.FC<BreederVerificationFormProps> = ({ data, onChange }) => {
  const handleFileUpload = (file: File, type: string) => {
    onChange({
      ...data,
      documents: {
        ...data.documents,
        [type]: file
      }
    });
  };

  const handleInputChange = (field: string, value: string | number) => {
    onChange({
      ...data,
      [field]: value
    });
  };

  const handleSpecializationChange = (specialization: string, checked: boolean) => {
    const newSpecializations = checked
      ? [...data.specialization, specialization]
      : data.specialization.filter(s => s !== specialization);
    
    onChange({
      ...data,
      specialization: newSpecializations
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Breeding Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="breedingLicense">Breeding License Number</Label>
              <Input
                id="breedingLicense"
                value={data.breedingLicenseNumber}
                onChange={(e) => handleInputChange('breedingLicenseNumber', e.target.value)}
                placeholder="Enter your breeding license number"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="experience">Years of Experience *</Label>
              <Select
                value={data.yearsOfExperience.toString()}
                onValueChange={(value) => handleInputChange('yearsOfExperience', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  {[...Array(20)].map((_, i) => (
                    <SelectItem key={i} value={(i + 1).toString()}>
                      {i + 1} {i === 0 ? 'year' : 'years'}
                    </SelectItem>
                  ))}
                  <SelectItem value="20">20+ years</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="facilityAddress">Facility Address *</Label>
            <Textarea
              id="facilityAddress"
              value={data.facilityAddress}
              onChange={(e) => handleInputChange('facilityAddress', e.target.value)}
              placeholder="Enter your breeding facility address"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insurance">Insurance Policy Number</Label>
            <Input
              id="insurance"
              value={data.insurancePolicyNumber}
              onChange={(e) => handleInputChange('insurancePolicyNumber', e.target.value)}
              placeholder="Enter your insurance policy number"
            />
          </div>

          <div className="space-y-3">
            <Label>Specialization *</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {SPECIALIZATIONS.map((spec) => (
                <div key={spec} className="flex items-center space-x-2">
                  <Checkbox
                    id={spec}
                    checked={data.specialization.includes(spec)}
                    onCheckedChange={(checked) => handleSpecializationChange(spec, checked as boolean)}
                  />
                  <Label htmlFor={spec} className="text-sm">{spec}</Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Required Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label className="text-sm font-medium">Breeding License (if applicable)</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="breedingLicense"
                existingFile={data.documents.breedingLicense?.name}
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Facility Inspection Certificate</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="facilityInspection"
                existingFile={data.documents.facilityInspection?.name}
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Veterinary Records/References *</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="veterinaryRecords"
                existingFile={data.documents.veterinaryRecords?.name}
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Insurance Document</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="insuranceDocument"
                existingFile={data.documents.insuranceDocument?.name}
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
            <div>
              <Label className="text-sm font-medium">Facility Photos *</Label>
              <FileUpload
                onFileUpload={handleFileUpload}
                documentType="facilityPhotos"
                existingFile={data.documents.facilityPhotos?.name}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BreederVerificationForm;
