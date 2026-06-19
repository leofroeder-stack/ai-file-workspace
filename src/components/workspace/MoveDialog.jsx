import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Folder, Home } from 'lucide-react';

export default function MoveDialog({ open, onClose, folders, onMove }) {
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeFolders = (folders || []).filter(f => !f.is_deleted);

  const handleMove = async () => {
    setLoading(true);
    await onMove(selectedFolder);
    setLoading(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move to...</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-1 max-h-64 overflow-y-auto">
          <button
            onClick={() => setSelectedFolder(null)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              selectedFolder === null ? 'bg-primary/10 text-primary' : 'hover:bg-secondary'
            }`}
          >
            <Home className="w-4 h-4" />
            Home (Root)
          </button>
          {activeFolders.map(f => (
            <button
              key={f.id}
              onClick={() => setSelectedFolder(f.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedFolder === f.id ? 'bg-primary/10 text-primary' : 'hover:bg-secondary'
              }`}
            >
              <Folder className="w-4 h-4" />
              {f.name}
            </button>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleMove} disabled={loading}>{loading ? 'Moving...' : 'Move Here'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}