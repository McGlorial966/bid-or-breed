import React, { useState } from 'react';
import { FileText, Download, X, Image as ImageIcon, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export interface Attachment {
  url: string;
  type: 'image' | 'file';
  name: string;
  size: number;
}

interface AttachmentPreviewProps {
  attachments: Attachment[];
  isOwn?: boolean;
}

const AttachmentPreview: React.FC<AttachmentPreviewProps> = ({ attachments, isOwn = false }) => {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    if (['pdf'].includes(ext || '')) return <FileText className="w-8 h-8 text-red-500" />;
    if (['doc', 'docx'].includes(ext || '')) return <FileText className="w-8 h-8 text-blue-500" />;
    if (['xls', 'xlsx'].includes(ext || '')) return <FileText className="w-8 h-8 text-green-500" />;
    return <File className="w-8 h-8 text-muted-foreground" />;
  };

  const handleDownload = async (url: string, name: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const images = attachments.filter(a => a.type === 'image');
  const files = attachments.filter(a => a.type === 'file');

  return (
    <>
      {/* Image Grid */}
      {images.length > 0 && (
        <div className={`grid gap-1 mt-2 ${images.length === 1 ? 'grid-cols-1' : images.length === 2 ? 'grid-cols-2' : 'grid-cols-2'}`}>
          {images.map((img, index) => (
            <div
              key={index}
              className="relative cursor-pointer overflow-hidden rounded-lg"
              onClick={() => setLightboxImage(img.url)}
            >
              <img
                src={img.url}
                alt={img.name}
                className="w-full h-32 object-cover hover:opacity-90 transition-opacity"
              />
            </div>
          ))}
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2 mt-2">
          {files.map((file, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 p-2 rounded-lg ${
                isOwn ? 'bg-white/10' : 'bg-muted'
              }`}
            >
              {getFileIcon(file.name)}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${isOwn ? 'text-white' : 'text-foreground'}`}>
                  {file.name}
                </p>
                <p className={`text-xs ${isOwn ? 'text-white/70' : 'text-muted-foreground'}`}>
                  {formatFileSize(file.size)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(file.url, file.name)}
                className={isOwn ? 'text-white hover:bg-white/20' : ''}
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Image Lightbox */}
      <Dialog open={!!lightboxImage} onOpenChange={() => setLightboxImage(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black/90">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 z-10 text-white hover:bg-white/20"
            onClick={() => setLightboxImage(null)}
          >
            <X className="w-6 h-6" />
          </Button>
          {lightboxImage && (
            <img
              src={lightboxImage}
              alt="Full size preview"
              className="w-full h-auto max-h-[80vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AttachmentPreview;
