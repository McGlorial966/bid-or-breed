import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth, type AccountType } from '@/context/AuthContext';
import { Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react';
import SignupSteps from '@/components/SignupSteps';
import AccountTypeSelector from '@/components/AccountTypeSelector';
import BidderVerificationForm from '@/components/verification/BidderVerificationForm';
import BreederVerificationForm from '@/components/verification/BreederVerificationForm';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

const Signup = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('general_user');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bidderData, setBidderData] = useState<BidderVerificationData>({
    businessName: '',
    businessRegistrationNumber: '',
    taxId: '',
    businessAddress: '',
    bankingDetails: {
      accountHolder: '',
      bankName: '',
      accountNumber: '',
      routingNumber: ''
    },
    documents: {}
  });
  const [breederData, setBreederData] = useState<BreederVerificationData>({
    breedingLicenseNumber: '',
    facilityAddress: '',
    yearsOfExperience: 1,
    specialization: [],
    insurancePolicyNumber: '',
    documents: {}
  });

  const navigate = useNavigate();
  const { signUp } = useAuth();
  const { toast } = useToast();

  const steps = ['Basic Info', 'Account Type', ...(accountType !== 'general_user' ? ['Verification'] : [])];

  const validatePassword = (password: string) => {
    const errors = [];
    if (password.length < 8) errors.push("at least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("one uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("one lowercase letter");
    if (!/\d/.test(password)) errors.push("one number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("one special character");
    return errors;
  };

  const uploadDocuments = async (userId: string, documents: any, documentPrefix: string) => {
    const uploadPromises = Object.entries(documents).map(async ([key, file]) => {
      if (file instanceof File) {
        const fileName = `${userId}/${documentPrefix}_${key}_${Date.now()}.${file.name.split('.').pop()}`;
        const { data, error } = await supabase.storage
          .from('verification-documents')
          .upload(fileName, file);
        
        if (error) throw error;
        
        // Save document record in database
        await supabase.from('verification_documents').insert({
          user_id: userId,
          document_type: `${documentPrefix}_${key}`,
          file_name: file.name,
          file_path: data.path,
          file_size: file.size,
          mime_type: file.type
        });
        
        return { [key]: data.path };
      }
      return {};
    });
    
    return Promise.all(uploadPromises);
  };

  const handleNext = () => {
    if (currentStep === 0) {
      // Validate basic info
      if (!email || !password || !confirmPassword || !fullName) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required fields.",
          variant: "destructive"
        });
        return;
      }
      
      if (password !== confirmPassword) {
        toast({
          title: "Password Mismatch",
          description: "Passwords do not match.",
          variant: "destructive"
        });
        return;
      }
      
      const passwordErrors = validatePassword(password);
      if (passwordErrors.length > 0) {
        toast({
          title: "Password Requirements",
          description: `Password must have ${passwordErrors.join(', ')}.`,
          variant: "destructive"
        });
        return;
      }
    }
    
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    
    try {
      // Check if this is the bootstrap admin user
      const isBootstrapAdmin = email.toLowerCase() === 'mcgthegreat@gmail.com' && accountType === 'admin';
      
      const success = await signUp(email, password, fullName, accountType);
      
      if (success) {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Special handling for bootstrap admin
          if (isBootstrapAdmin) {
            // Directly update the user's account type to admin
            await supabase.from('profiles').update({
              account_type: 'admin'
            }).eq('id', user.id);

            toast({
              title: "Admin Account Created",
              description: "Welcome! Your admin account has been created successfully.",
            });
          } else if (accountType === 'admin') {
            // For other admin requests, create approval request
            await supabase.from('admin_approval_requests').insert({
              user_id: user.id,
              requested_account_type: accountType,
              justification: "Request for admin account access"
            });

            toast({
              title: "Account Created",
              description: "Your admin account request has been submitted for approval. You'll be notified once reviewed.",
            });
          } else if (accountType !== 'general_user') {
            // Handle bidder/breeder verification as before
            let documentPaths = {};
            
            if (accountType === 'bidder') {
              const uploadedDocs = await uploadDocuments(user.id, bidderData.documents, 'bidder');
              documentPaths = Object.assign({}, ...uploadedDocs);
              
              await supabase.from('verification_requests').insert({
                user_id: user.id,
                account_type: accountType,
                submitted_data: {
                  ...bidderData,
                  documents: documentPaths
                }
              });
            } else if (accountType === 'breeder') {
              const uploadedDocs = await uploadDocuments(user.id, breederData.documents, 'breeder');
              documentPaths = Object.assign({}, ...uploadedDocs);
              
              await supabase.from('verification_requests').insert({
                user_id: user.id,
                account_type: accountType,
                submitted_data: {
                  ...breederData,
                  documents: documentPaths
                }
              });
            }
            
            toast({
              title: "Account Created",
              description: "Your verification request has been submitted and is under review.",
            });
          } else {
            toast({
              title: "Account Created",
              description: "Welcome to Bid & Breed! Please check your email to verify your account.",
            });
          }
        }
        
        navigate('/feed');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const passwordErrors = password ? validatePassword(password) : [];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#36A668] to-[#2d8f55] flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="text-center space-y-4">
          <CardTitle className="text-2xl font-bold text-[#36A668]">Create Account</CardTitle>
          <CardDescription className="text-gray-600">
            Join the Bid & Breed community
          </CardDescription>
          <SignupSteps currentStep={currentStep} steps={steps} />
        </CardHeader>
        <CardContent>
          {/* Step 1: Basic Information */}
          {currentStep === 0 && (
            <div className="space-y-4 max-w-md mx-auto">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                
                {password && (
                  <div className="text-xs space-y-1">
                    <p className="font-medium text-gray-700">Password requirements:</p>
                    <ul className="space-y-1">
                      <li className={`flex items-center ${password.length >= 8 ? 'text-green-600' : 'text-gray-500'}`}>
                        <span className="mr-2">{password.length >= 8 ? '✓' : '•'}</span>
                        At least 8 characters
                      </li>
                      <li className={`flex items-center ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <span className="mr-2">{/[A-Z]/.test(password) ? '✓' : '•'}</span>
                        One uppercase letter
                      </li>
                      <li className={`flex items-center ${/[a-z]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <span className="mr-2">{/[a-z]/.test(password) ? '✓' : '•'}</span>
                        One lowercase letter
                      </li>
                      <li className={`flex items-center ${/\d/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <span className="mr-2">{/\d/.test(password) ? '✓' : '•'}</span>
                        One number
                      </li>
                      <li className={`flex items-center ${/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                        <span className="mr-2">{/[!@#$%^&*(),.?":{}|<>]/.test(password) ? '✓' : '•'}</span>
                        One special character
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-600">Passwords do not match</p>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Account Type Selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <AccountTypeSelector
                selectedType={accountType}
                onSelectType={setAccountType}
              />
            </div>
          )}

          {/* Step 3: Verification Forms */}
          {currentStep === 2 && accountType === 'bidder' && (
            <BidderVerificationForm
              data={bidderData}
              onChange={setBidderData}
            />
          )}

          {currentStep === 2 && accountType === 'breeder' && (
            <BreederVerificationForm
              data={breederData}
              onChange={setBreederData}
            />
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t">
            <div>
              {currentStep > 0 && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex items-center"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              )}
            </div>

            <div>
              {!isLastStep ? (
                <Button
                  onClick={handleNext}
                  className="bg-[#36A668] hover:bg-[#2d8f55] flex items-center"
                >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="bg-[#36A668] hover:bg-[#2d8f55]"
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>
              )}
            </div>
          </div>

          <div className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-[#36A668] hover:text-[#2d8f55] font-medium">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;
