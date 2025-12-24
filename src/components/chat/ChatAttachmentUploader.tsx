import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Paperclip, X, Upload, Image, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import type { Attachment } from './AttachmentPreview';

interface ChatAttachmentUploaderProps {
  onUploadComplete: (attachments: Attachment[]) => void;
  onClose: () => void;
}

interface PendingFile {
  file: File;
  preview?: string;
  progress: number;
  uploading: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
];

const ChatAttachmentUploader: React.FC<ChatAttachmentUploaderProps> = ({
  onUploadComplete,
  onClose,
}) => {
  const { user } = useAuth();
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      toast({
        title: 'Invalid files',
        description: 'Some files were rejected. Max size is 10MB.',
        variant: 'destructive',
      });
    }

    const newFiles: PendingFile[] = acceptedFiles.map((file) => ({
      file,
      preview: ACCEPTED_IMAGE_TYPES.includes(file.type)
        ? URL.createObjectURL(file)
        : undefined,
      progress: 0,
      uploading: false,
    }));

    setPendingFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_FILE_SIZE,
    accept: {
      'image/*': ACCEPTED_IMAGE_TYPES,
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/plain': ['.txt'],
    },
  });

  const removeFile = (index: number) => {
    setPendingFiles((prev) => {
      const newFiles = [...prev];
      if (newFiles[index].preview) {
        URL.revokeObjectURL(newFiles[index].preview!);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const uploadFiles = async () => {
    if (!user || pendingFiles.length === 0) return;

    setUploading(true);
    const uploadedAttachments: Attachment[] = [];

    try {
      for (let i = 0; i < pendingFiles.length; i++) {
        const { file } = pendingFiles[i];
        
        setPendingFiles((prev) =>
          prev.map((f, idx) =>
            idx === i ? { ...f, uploading: true } : f
          )
        );

        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data, error } = await supabase.storage
          .from('chat-attachments')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) throw error;

        const { data: urlData } = supabase.storage
          .from('chat-attachments')
          .getPublicUrl(fileName);

        uploadedAttachments.push({
          url: urlData.publicUrl,
          type: ACCEPTED_IMAGE_TYPES.includes(file.type) ? 'image' : 'file',
          name: file.name,
          size: file.size,
        });

        setPendingFiles((prev) =>
          prev.map((f, idx) =>
            idx === i ? { ...f, progress: 100, uploading: false } : f
          )
        );
      }

      onUploadComplete(uploadedAttachments);
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: 'Failed to upload files. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 bg-card border rounded-lg shadow-lg">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
        {isDragActive ? (
          <p className="text-primary">Drop files here...</p>
        ) : (
          <div>
            <p className="text-foreground">Drag & drop files here, or click to select</p>
            <p className="text-sm text-muted-foreground mt-1">
              Images, PDFs, Documents (max 10MB)
            </p>
          </div>
        )}
      </div>

      {/* Pending Files Preview */}
      {pendingFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium text-foreground">Files to upload:</h4>
          <div className="grid grid-cols-2 gap-2">
            {pendingFiles.map((pf, index) => (
              <div
                key={index}
                className="relative flex items-center gap-2 p-2 bg-muted rounded-lg"
              >
                {pf.preview ? (
                  <img
                    src={pf.preview}
                    alt={pf.file.name}
                    className="w-10 h-10 object-cover rounded"
                  />
                ) : (
                  <FileText className="w-10 h-10 text-muted-foreground" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate text-foreground">{pf.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(pf.file.size / 1024).toFixed(1)} KB
                  </p>
                  {pf.uploading && <Progress value={pf.progress} className="h-1 mt-1" />}
                </div>
                {!uploading && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground"
                    onClick={() => removeFile(index)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-2 mt-4">
        <Button variant="outline" onClick={onClose} disabled={uploading}>
          Cancel
        </Button>
        <Button
          onClick={uploadFiles}
          disabled={pendingFiles.length === 0 || uploading}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Upload {pendingFiles.length} file{pendingFiles.length !== 1 ? 's' : ''}
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default ChatAttachmentUploader;
