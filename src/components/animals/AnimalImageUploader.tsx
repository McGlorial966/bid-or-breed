import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Upload, X, Loader2 } from 'lucide-react';

interface Props {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  folder?: string; // sub-folder under {userId}/, e.g. animal id or "new"
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const AnimalImageUploader: React.FC<Props> = ({ value, onChange, max = 6, folder = 'new' }) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || !user) return;
    const remaining = max - value.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${max} images`);
      return;
    }
    const list = Array.from(files).slice(0, remaining);
    setUploading(true);
    const uploaded: string[] = [];
    try {
      for (const file of list) {
        if (!ALLOWED.includes(file.type)) {
          toast.error(`${file.name}: only JPG, PNG, or WebP`);
          continue;
        }
        if (file.size > MAX_BYTES) {
          toast.error(`${file.name}: exceeds 5 MB`);
          continue;
        }
        const ext = file.name.split('.').pop() || 'jpg';
        const path = `${user.id}/${folder}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from('animal-images').upload(path, file, {
          cacheControl: '3600',
          upsert: false,
        });
        if (error) {
          console.error(error);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }
        const { data: pub } = supabase.storage.from('animal-images').getPublicUrl(path);
        uploaded.push(pub.publicUrl);
      }
      if (uploaded.length) onChange([...value, ...uploaded]);
    } finally {
      setUploading(false);
    }
  };

  const remove = (url: string) => {
    onChange(value.filter((u) => u !== url));
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {value.map((url) => (
          <div key={url} className="relative group aspect-square rounded-md overflow-hidden border">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => remove(url)}
              className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
              aria-label="Remove"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {value.length < max && (
          <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed rounded-md cursor-pointer text-muted-foreground hover:bg-muted">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
            <span className="text-xs mt-1">{uploading ? 'Uploading' : 'Add'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
              disabled={uploading}
            />
          </label>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Up to {max} images, JPG/PNG/WebP, 5 MB each.
      </p>
    </div>
  );
};

export default AnimalImageUploader;
