import React from 'react';
import { X, Star, StarOff, Download, Tag, Calendar, HardDrive, FileType } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatFileSize } from '@/lib/fileUtils';
import moment from 'moment';

export default function FilePreviewPanel({ item, isFolder, onClose, onToggleFavorite }) {
  if (!item) return null;

  const renderPreview = () => {
    if (isFolder) {
      return (
        <div className="flex items-center justify-center h-48 bg-secondary/50 rounded-xl">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-2 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="text-3xl">📁</span>
            </div>
            <p className="text-sm text-muted-foreground">Folder</p>
          </div>
        </div>
      );
    }
    if (item.file_type === 'image' && item.file_url) {
      return <img src={item.file_url} alt={item.name} className="w-full h-48 object-cover rounded-xl" />;
    }
    if (item.file_type === 'video' && item.file_url) {
      return <video src={item.file_url} controls className="w-full h-48 rounded-xl object-cover" />;
    }
    if (item.file_type === 'audio' && item.file_url) {
      return (
        <div className="flex items-center justify-center h-48 bg-secondary/50 rounded-xl">
          <audio src={item.file_url} controls className="w-full px-4" />
        </div>
      );
    }
    if (item.file_type === 'pdf' && item.file_url) {
      return <iframe src={item.file_url} title={item.name} className="w-full h-48 rounded-xl border-0" />;
    }
    return (
      <div className="flex items-center justify-center h-48 bg-secondary/50 rounded-xl">
        <span className="text-4xl">📄</span>
      </div>
    );
  };

  return (
    <div className="w-72 h-full bg-card border-l border-border flex flex-col shrink-0 overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <h3 className="text-sm font-semibold truncate">Details</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {renderPreview()}

        <div>
          <h4 className="font-semibold text-sm mb-1 truncate">{item.name}</h4>
          {item.ai_summary && (
            <p className="text-xs text-muted-foreground leading-relaxed">{item.ai_summary}</p>
          )}
        </div>

        <div className="space-y-2.5">
          {!isFolder && (
            <>
              <div className="flex items-center gap-2 text-xs">
                <FileType className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Type:</span>
                <span className="font-medium">{item.file_type || 'Unknown'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <HardDrive className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Size:</span>
                <span className="font-medium">{formatFileSize(item.size)}</span>
              </div>
            </>
          )}
          <div className="flex items-center gap-2 text-xs">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Created:</span>
            <span className="font-medium">{moment(item.created_date).format('MMM D, YYYY')}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Modified:</span>
            <span className="font-medium">{moment(item.updated_date).format('MMM D, YYYY')}</span>
          </div>
        </div>

        {(item.tags?.length > 0 || item.ai_tags?.length > 0) && (
          <div>
            <div className="flex items-center gap-1 mb-2 text-xs text-muted-foreground">
              <Tag className="w-3.5 h-3.5" />
              <span>Tags</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {[...(item.tags || []), ...(item.ai_tags || [])].map(tag => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0.5">{tag}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => onToggleFavorite(item, isFolder)}>
            {item.is_favorite ? <><StarOff className="w-3.5 h-3.5 mr-1" /> Unfavorite</> : <><Star className="w-3.5 h-3.5 mr-1" /> Favorite</>}
          </Button>
          {!isFolder && item.file_url && (
            <Button variant="outline" size="sm" className="h-8 text-xs" asChild>
              <a href={item.file_url} download target="_blank" rel="noreferrer">
                <Download className="w-3.5 h-3.5" />
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}