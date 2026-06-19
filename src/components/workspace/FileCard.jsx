import React from 'react';
import { Folder, Image, FileText, Video, Music, File, FileCode, Archive, Sheet, Star } from 'lucide-react';
import { formatFileSize, getFileColor } from '@/lib/fileUtils';
import moment from 'moment';

const iconMap = { Image, FileText, Video, Music, File, FileCode, Archive, Sheet };

function FileIcon({ type, fileUrl, isFolder }) {
  if (isFolder) return <Folder className="w-10 h-10 text-primary fill-primary/20" />;
  if (type === 'image' && fileUrl) {
    return <img src={fileUrl} alt="" className="w-full h-full object-cover rounded-lg" />;
  }
  const color = getFileColor(type);
  const iconNames = { image: 'Image', video: 'Video', audio: 'Music', pdf: 'FileText', document: 'FileText', spreadsheet: 'Sheet', text: 'FileCode', archive: 'Archive', other: 'File' };
  const IconComp = iconMap[iconNames[type] || 'File'] || File;
  return <IconComp className={`w-10 h-10 ${color}`} />;
}

export default function FileCard({ item, isFolder, isSelected, onClick, onDoubleClick, onContextMenu, viewMode }) {
  if (viewMode === 'list') {
    return (
      <div
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onContextMenu={onContextMenu}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-150 group ${
          isSelected ? 'bg-primary/10 ring-1 ring-primary/30' : 'hover:bg-secondary/70'
        }`}
      >
        <div className="w-8 h-8 flex items-center justify-center shrink-0">
          <FileIcon type={item.file_type} fileUrl={isFolder ? null : item.file_url} isFolder={isFolder} />
        </div>
        <span className="flex-1 text-sm font-medium truncate">{item.name}</span>
        {item.is_favorite && <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500 shrink-0" />}
        {!isFolder && <span className="text-xs text-muted-foreground shrink-0">{formatFileSize(item.size)}</span>}
        <span className="text-xs text-muted-foreground shrink-0">{moment(item.updated_date || item.created_date).fromNow()}</span>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
      className={`group relative flex flex-col items-center p-3 rounded-xl cursor-pointer transition-all duration-150 ${
        isSelected ? 'bg-primary/10 ring-1 ring-primary/30' : 'hover:bg-secondary/70'
      }`}
    >
      {item.is_favorite && (
        <Star className="absolute top-2 right-2 w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
      )}
      <div className="w-16 h-16 flex items-center justify-center mb-2 rounded-lg overflow-hidden">
        <FileIcon type={item.file_type} fileUrl={isFolder ? null : item.file_url} isFolder={isFolder} />
      </div>
      <span className="text-xs font-medium text-center truncate w-full">{item.name}</span>
      {!isFolder && <span className="text-[10px] text-muted-foreground">{formatFileSize(item.size)}</span>}
    </div>
  );
}