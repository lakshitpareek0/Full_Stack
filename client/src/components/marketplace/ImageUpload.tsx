import React, { useState } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';

interface ImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  images,
  onChange,
  maxImages = 6,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length + files.length > maxImages) {
      setErrorMessage(`You can upload a maximum of ${maxImages} images.`);
      return;
    }

    setErrorMessage('');
    setIsUploading(true);

    try {
      const fileList = Array.from(files);
      const uploadedUrls = await marketplaceApi.uploadMultipleImages(fileList);
      onChange([...images, ...uploadedUrls]);
    } catch (err: any) {
      setErrorMessage(err.message || 'Image upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (indexToRemove: number) => {
    onChange(images.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
          Listing Photographs ({images.length}/{maxImages})
        </label>
        <span className="text-[11px] text-slate-400">JPG, PNG, WEBP up to 5MB each</span>
      </div>

      {errorMessage && (
        <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
          {errorMessage}
        </div>
      )}

      {/* Thumbnails grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {images.map((imgUrl, index) => (
          <div
            key={index}
            className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm"
          >
            <img src={imgUrl} alt={`Uploaded ${index + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/80 p-1 text-white opacity-0 group-hover:opacity-100 transition hover:bg-rose-600"
              title="Remove photograph"
            >
              <X className="h-3 w-3" />
            </button>
            {index === 0 && (
              <span className="absolute bottom-1 left-1 rounded bg-indigo-600 px-1 py-0.2 text-[9px] font-bold text-white">
                Cover
              </span>
            )}
          </div>
        ))}

        {/* Upload Trigger Button */}
        {images.length < maxImages && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 transition text-slate-500 hover:text-indigo-600">
            {isUploading ? (
              <div className="flex flex-col items-center gap-1">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                <span className="text-[10px] font-medium">Uploading...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-center p-2">
                <UploadCloud className="h-6 w-6" />
                <span className="text-[11px] font-semibold leading-tight">Add Photo</span>
              </div>
            )}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={isUploading}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>
    </div>
  );
};
