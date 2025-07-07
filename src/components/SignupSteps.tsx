
import React from 'react';
import { Check } from 'lucide-react';

interface SignupStepsProps {
  currentStep: number;
  steps: string[];
}

const SignupSteps: React.FC<SignupStepsProps> = ({ currentStep, steps }) => {
  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                index < currentStep
                  ? 'bg-[#36A668] text-white'
                  : index === currentStep
                  ? 'bg-[#36A668] text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {index < currentStep ? (
                <Check className="w-4 h-4" />
              ) : (
                index + 1
              )}
            </div>
            <div className="ml-2 text-xs font-medium text-gray-600 hidden sm:block">
              {step}
            </div>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`w-8 h-0.5 mx-2 ${
                index < currentStep ? 'bg-[#36A668]' : 'bg-gray-200'
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default SignupSteps;
