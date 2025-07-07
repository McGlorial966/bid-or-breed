
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, Shield, Heart, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({ isOpen, onClose }) => {
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File[]}>({
    vaccines: [],
    identification: [],
    agreements: []
  });

  const documentTypes = [
    {
      id: 'vaccines',
      title: 'Vaccination Records',
      icon: <Heart className="h-5 w-5" />,
      description: 'Upload vaccination cards and health certificates',
      accept: '.pdf,.jpg,.jpeg,.png'
    },
    {
      id: 'identification',
      title: 'ID Documents',
      icon: <Shield className="h-5 w-5" />,
      description: 'Upload ID copies and business registration',
      accept: '.pdf,.jpg,.jpeg,.png'
    },
    {
      id: 'agreements',
      title: 'Buyer Agreements',
      icon: <FileText className="h-5 w-5" />,
      description: 'Upload standard buyer agreement templates',
      accept: '.pdf,.doc,.docx'
    }
  ];

  const handleFileUpload = (documentType: string, files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    setUploadedFiles(prev => ({
      ...prev,
      [documentType]: [...prev[documentType], ...fileArray]
    }));

    toast({
      title: "Files uploaded",
      description: `${fileArray.length} file(s) uploaded successfully`,
    });
  };

  const removeFile = (documentType: string, index: number) => {
    setUploadedFiles(prev => ({
      ...prev,
      [documentType]: prev[documentType].filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = () => {
    const totalFiles = Object.values(uploadedFiles).flat().length;
    if (totalFiles === 0) {
      toast({
        title: "No files selected",
        description: "Please upload at least one document",
        variant: "destructive"
      });
      return;
    }

    // Here you would typically upload files to storage
    toast({
      title: "Documents submitted",
      description: `${totalFiles} document(s) submitted for review`,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Documents
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {documentTypes.map((docType) => (
            <Card key={docType.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  {docType.icon}
                  {docType.title}
                </CardTitle>
                <p className="text-sm text-gray-600">{docType.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    id={`file-${docType.id}`}
                    multiple
                    accept={docType.accept}
                    onChange={(e) => handleFileUpload(docType.id, e.target.files)}
                    className="hidden"
                  />
                  <label
                    htmlFor={`file-${docType.id}`}
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="h-8 w-8 text-gray-400" />
                    <span className="text-sm font-medium">Click to upload files</span>
                    <span className="text-xs text-gray-500">
                      Supported formats: {docType.accept.replace(/\./g, '').toUpperCase()}
                    </span>
                  </label>
                </div>

                {uploadedFiles[docType.id].length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Uploaded files:</p>
                    {uploadedFiles[docType.id].map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm truncate">{file.name}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFile(docType.id, index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="flex-1 bg-bidbreed-purple hover:bg-bidbreed-deep-purple">
              Submit Documents
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentUploadModal;
