import React from 'react';
import { Clock } from 'lucide-react';
import FileCard from './FileCard';

export default function RecentView({ recentFiles, onFileClick, onFileDoubleClick, onContextMenu, viewMode, selectedItems }) {
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-muted-foreground" />
        <h2 className="font-heading font-semibold">Recent Files</h2>
      </div>
      {recentFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Clock className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">No recent files</p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1' : 'space-y-0.5'}>
          {recentFiles.map(file => (
            <FileCard
              key={file.id}
              item={file}
              isFolder={false}
              isSelected={selectedItems.includes(file.id)}
              onClick={(e) => onFileClick(file, e)}
              onDoubleClick={() => onFileDoubleClick(file)}
              onContextMenu={(e) => onContextMenu(e, file, false)}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}