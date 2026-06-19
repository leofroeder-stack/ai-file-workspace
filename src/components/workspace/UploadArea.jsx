import React, { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { getFileTypeFromName } from '@/lib/fileUtils';

export default function UploadArea({ currentFolderId, onUploadComplete, logActivity }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const processFiles = async (fileList) => {
    if (!fileList.length) return;
    setUploading(true);
    for (const file of fileList) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const newFile = await base44.entities.File.create({
          name: file.name,
          file_url,
          file_type: getFileTypeFromName(file.name),
          mime_type: file.type,
          size: file.size,
          folder_id: currentFolderId || undefined,
        });
        await logActivity('upload', 'file', file.name, newFile.id, `Uploaded ${file.name}`);
      } catch (e) {
        console.error('Upload failed:', e);
      }
    }
    setUploading(false);
    onUploadComplete();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <>
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`${dragOver ? 'fixed inset-0 z-40 bg-primary/10 backdrop-blur-sm flex items-center justify-center' : 'hidden'}`}
      >
        <div className="bg-card rounded-2xl p-12 shadow-2xl border-2 border-dashed border-primary text-center">
          <Upload className="w-12 h-12 mx-auto mb-4 text-primary" />
          <p className="text-lg font-semibold">Drop files here to upload</p>
        </div>
      </div>

      <input ref={inputRef} type="file" multiple className="hidden" onChange={e => processFiles(Array.from(e.target.files))} />

      <Button
        variant="outline"
        size="sm"
        className="h-8 text-xs gap-1.5"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
        {uploading ? 'Uploading...' : 'Upload'}
      </Button>
    </>
  );
}