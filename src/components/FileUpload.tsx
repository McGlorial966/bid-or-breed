
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, X, FileText, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FileUploadProps {
  onFileUpload: (file: File, type: string) => void;
  documentType: string;
  accept?: string;
  maxSize?: number;
  existingFile?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileUpload,
  documentType,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxSize = 5 * 1024 * 1024, // 5MB
  existingFile
}) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError('');
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors.some((e: any) => e.code === 'file-too-large')) {
        setError('File is too large. Maximum size is 5MB.');
      } else if (rejection.errors.some((e: any) => e.code === 'file-invalid-type')) {
        setError('Invalid file type. Please upload PDF, JPG, or PNG files.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadedFile(file);
      onFileUpload(file, documentType);
      toast({
        title: "File uploaded",
        description: `${file.name} has been uploaded successfully.`,
      });
    }
  }, [onFileUpload, documentType, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize,
    multiple: false
  });

  const removeFile = () => {
    setUploadedFile(null);
    setError('');
  };

  const hasFile = uploadedFile || existingFile;

  return (
    <div className="space-y-2">
      {!hasFile && (
        <Card className={`border-2 border-dashed transition-colors ${
          isDragActive ? 'border-[#36A668] bg-green-50' : 'border-gray-300'
        }`}>
          <CardContent className="p-6">
            <div
              {...getRootProps()}
              className="cursor-pointer flex flex-col items-center justify-center space-y-2 text-center"
            >
              <input {...getInputProps()} />
              <Upload className="h-8 w-8 text-gray-400" />
              <div className="text-sm text-gray-600">
                <span className="font-medium text-[#36A668]">Click to upload</span> or drag and drop
              </div>
              <div className="text-xs text-gray-500">
                PDF, JPG, PNG up to 5MB
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {hasFile && (
        <Card className="border border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-[#36A668]" />
                <span className="text-sm font-medium">
                  {uploadedFile?.name || existingFile}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={removeFile}
                className="text-red-500 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="flex items-center space-x-2 text-red-600 text-sm">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
