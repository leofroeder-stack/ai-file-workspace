import React, { useEffect, useRef } from 'react';
import { FolderOpen, Pencil, Trash2, Copy, Move, Star, StarOff, Info, Download } from 'lucide-react';

export default function ContextMenu({ x, y, item, isFolder, onClose, onAction }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const menuItems = [
    ...(isFolder ? [{ id: 'open', label: 'Open', icon: FolderOpen }] : []),
    ...(!isFolder ? [{ id: 'download', label: 'Download', icon: Download }] : []),
    { id: 'rename', label: 'Rename', icon: Pencil },
    { id: 'copy', label: 'Duplicate', icon: Copy },
    { id: 'move', label: 'Move to...', icon: Move },
    item?.is_favorite
      ? { id: 'unfavorite', label: 'Remove Favorite', icon: StarOff }
      : { id: 'favorite', label: 'Add to Favorites', icon: Star },
    { id: 'details', label: 'Details', icon: Info },
    { id: 'delete', label: 'Move to Trash', icon: Trash2, destructive: true },
  ];

  return (
    <div
      ref={ref}
      className="fixed z-50 bg-popover/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl py-1.5 min-w-48 animate-in fade-in zoom-in-95 duration-100"
      style={{ left: Math.min(x, window.innerWidth - 200), top: Math.min(y, window.innerHeight - 300) }}
    >
      {menuItems.map(mi => (
        <button
          key={mi.id}
          onClick={() => { onAction(mi.id, item, isFolder); onClose(); }}
          className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
            mi.destructive ? 'text-destructive hover:bg-destructive/10' : 'hover:bg-accent/50'
          }`}
        >
          <mi.icon className="w-4 h-4" />
          {mi.label}
        </button>
      ))}
    </div>
  );
}