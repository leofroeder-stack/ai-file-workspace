import React from 'react';
import { Search, Grid3X3, List, SortAsc, Sun, Moon, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { base44 } from '@/api/base44Client';

export default function TopBar({ searchQuery, onSearchChange, viewMode, onViewModeChange, sortBy, onSortByChange, darkMode, onToggleDarkMode }) {
  return (
    <header className="h-14 bg-card/80 backdrop-blur-xl border-b border-border flex items-center gap-3 px-4 shrink-0">
      <div className="flex-1 max-w-xl relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search files, folders, tags..."
          className="pl-10 bg-secondary/50 border-0 focus-visible:ring-1 h-9"
        />
      </div>

      <div className="flex items-center gap-1">
        <div className="flex bg-secondary rounded-lg p-0.5">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-card shadow-sm' : 'hover:bg-card/50'}`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-card shadow-sm' : 'hover:bg-card/50'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <SortAsc className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onSortByChange('name')}>Name</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSortByChange('date')}>Date</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSortByChange('size')}>Size</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSortByChange('type')}>Type</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleDarkMode}>
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => base44.auth.logout('/')}>
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}