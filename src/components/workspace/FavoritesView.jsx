import React from 'react';
import { Star } from 'lucide-react';
import FileCard from './FileCard';

export default function FavoritesView({ favoriteFiles, favoriteFolders, onItemClick, onItemDoubleClick, onContextMenu, viewMode, selectedItems }) {
  const allItems = [...favoriteFolders.map(f => ({ ...f, _isFolder: true })), ...favoriteFiles.map(f => ({ ...f, _isFolder: false }))];

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <Star className="w-5 h-5 text-yellow-500" />
        <h2 className="font-heading font-semibold">Favorites</h2>
      </div>
      {allItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Star className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">No favorites yet</p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1' : 'space-y-0.5'}>
          {allItems.map(item => (
            <FileCard
              key={item.id}
              item={item}
              isFolder={item._isFolder}
              isSelected={selectedItems.includes(item.id)}
              onClick={(e) => onItemClick(item, item._isFolder, e)}
              onDoubleClick={() => onItemDoubleClick(item, item._isFolder)}
              onContextMenu={(e) => onContextMenu(e, item, item._isFolder)}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}