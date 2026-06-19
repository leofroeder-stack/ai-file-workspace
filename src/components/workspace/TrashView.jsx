import React, { useState } from 'react';
import { Trash2, RotateCcw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import FileCard from './FileCard';
import ConfirmDialog from './ConfirmDialog';

export default function TrashView({ trashFiles, trashFolders, onRefresh, logActivity, viewMode }) {
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  const restoreItem = async (item, isFolder) => {
    const entity = isFolder ? base44.entities.Folder : base44.entities.File;
    await entity.update(item.id, { is_deleted: false, deleted_at: null });
    await logActivity('restore', isFolder ? 'folder' : 'file', item.name, item.id, `Restored ${item.name}`);
    onRefresh();
  };

  const permanentDelete = async (item, isFolder) => {
    const entity = isFolder ? base44.entities.Folder : base44.entities.File;
    await entity.delete(item.id);
    await logActivity('permanent_delete', isFolder ? 'folder' : 'file', item.name, item.id, `Permanently deleted ${item.name}`);
    onRefresh();
  };

  const emptyTrash = async () => {
    for (const f of trashFiles) await base44.entities.File.delete(f.id);
    for (const f of trashFolders) await base44.entities.Folder.delete(f.id);
    await logActivity('permanent_delete', 'file', 'All trash items', null, 'Emptied trash');
    setConfirmEmpty(false);
    onRefresh();
  };

  const allItems = [...trashFolders.map(f => ({ ...f, _isFolder: true })), ...trashFiles.map(f => ({ ...f, _isFolder: false }))];

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-muted-foreground" />
          <h2 className="font-heading font-semibold">Trash</h2>
          <span className="text-xs text-muted-foreground">({allItems.length} items)</span>
        </div>
        {allItems.length > 0 && (
          <Button variant="destructive" size="sm" className="h-8 text-xs" onClick={() => setConfirmEmpty(true)}>
            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            Empty Trash
          </Button>
        )}
      </div>

      {allItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Trash2 className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">Trash is empty</p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1' : 'space-y-0.5'}>
          {allItems.map(item => (
            <div key={item.id} className="relative group">
              <FileCard item={item} isFolder={item._isFolder} isSelected={false} onClick={() => {}} onDoubleClick={() => {}} onContextMenu={e => e.preventDefault()} viewMode={viewMode} />
              <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="secondary" size="icon" className="h-6 w-6" onClick={() => restoreItem(item, item._isFolder)}>
                  <RotateCcw className="w-3 h-3" />
                </Button>
                <Button variant="destructive" size="icon" className="h-6 w-6" onClick={() => permanentDelete(item, item._isFolder)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmEmpty}
        onClose={() => setConfirmEmpty(false)}
        title="Empty Trash?"
        description="This will permanently delete all items in the trash. This action cannot be undone."
        confirmLabel="Empty Trash"
        onConfirm={emptyTrash}
        destructive
      />
    </div>
  );
}