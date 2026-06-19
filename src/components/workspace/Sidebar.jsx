import React from 'react';
import { Home, Clock, Star, Trash2, Sparkles, Settings, Activity, FolderOpen } from 'lucide-react';

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'recent', label: 'Recent', icon: Clock },
  { id: 'favorites', label: 'Favorites', icon: Star },
  { id: 'trash', label: 'Trash', icon: Trash2 },
  { id: 'ai', label: 'AI Organizer', icon: Sparkles },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activeSection, onSectionChange, folders, onFolderClick }) {
  const rootFolders = (folders || []).filter(f => !f.parent_id && !f.is_deleted);

  return (
    <aside className="w-60 h-full bg-sidebar border-r border-sidebar-border flex flex-col shrink-0">
      <div className="p-4 pb-2">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-heading font-semibold text-sm text-sidebar-foreground">AI File Workspace</span>
        </div>
      </div>

      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onSectionChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeSection === item.id
                ? 'bg-sidebar-accent text-sidebar-primary'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
            }`}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.label}
          </button>
        ))}

        {rootFolders.length > 0 && (
          <>
            <div className="pt-4 pb-1 px-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Folders</span>
            </div>
            {rootFolders.map(folder => (
              <button
                key={folder.id}
                onClick={() => onFolderClick(folder.id)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground transition-all duration-150"
              >
                <FolderOpen className="w-4 h-4 shrink-0 text-primary" />
                <span className="truncate">{folder.name}</span>
              </button>
            ))}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground text-center">AI File Workspace v1.0</div>
      </div>
    </aside>
  );
}