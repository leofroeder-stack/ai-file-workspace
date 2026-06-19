import React from 'react';
import { Settings, Monitor, Grid3X3, List } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function SettingsView({ viewMode, onViewModeChange, darkMode, onToggleDarkMode, sortBy, onSortByChange }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 max-w-lg">
      <div className="flex items-center gap-2 mb-6">
        <Settings className="w-5 h-5 text-muted-foreground" />
        <h2 className="font-heading font-semibold">Settings</h2>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Appearance</h3>
          <div className="flex items-center justify-between py-2">
            <Label className="text-sm">Dark Mode</Label>
            <Switch checked={darkMode} onCheckedChange={onToggleDarkMode} />
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Default View</h3>
          <Select value={viewMode} onValueChange={onViewModeChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid"><div className="flex items-center gap-2"><Grid3X3 className="w-4 h-4" /> Grid</div></SelectItem>
              <SelectItem value="list"><div className="flex items-center gap-2"><List className="w-4 h-4" /> List</div></SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Default Sort</h3>
          <Select value={sortBy} onValueChange={onSortByChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="size">Size</SelectItem>
              <SelectItem value="type">Type</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}