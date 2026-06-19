import React, { useState, useEffect } from 'react';
import { Activity, Upload, Pencil, Trash2, RotateCcw, Copy, Move, Star, Tag, Sparkles, FolderPlus, File } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import moment from 'moment';

const actionIcons = {
  create: FolderPlus, upload: Upload, rename: Pencil, move: Move, copy: Copy,
  delete: Trash2, restore: RotateCcw, permanent_delete: Trash2,
  favorite: Star, unfavorite: Star, tag: Tag,
  ai_organize: Sparkles, ai_rename: Sparkles, ai_tag: Sparkles,
};

const actionColors = {
  create: 'text-blue-500 bg-blue-500/10', upload: 'text-green-500 bg-green-500/10',
  rename: 'text-orange-500 bg-orange-500/10', move: 'text-purple-500 bg-purple-500/10',
  copy: 'text-cyan-500 bg-cyan-500/10', delete: 'text-red-500 bg-red-500/10',
  restore: 'text-emerald-500 bg-emerald-500/10', permanent_delete: 'text-red-700 bg-red-700/10',
  favorite: 'text-yellow-500 bg-yellow-500/10', unfavorite: 'text-gray-500 bg-gray-500/10',
  tag: 'text-teal-500 bg-teal-500/10', ai_organize: 'text-violet-500 bg-violet-500/10',
  ai_rename: 'text-violet-500 bg-violet-500/10', ai_tag: 'text-violet-500 bg-violet-500/10',
};

export default function ActivityView() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.ActivityLog.list('-created_date', 50).then(data => { setLogs(data); setLoading(false); });
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-muted-foreground" />
        <h2 className="font-heading font-semibold">Activity Log</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Activity className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">No activity yet</p>
        </div>
      ) : (
        <div className="space-y-1">
          {logs.map(log => {
            const Icon = actionIcons[log.action] || File;
            const color = actionColors[log.action] || 'text-gray-500 bg-gray-500/10';
            return (
              <div key={log.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{log.target_name}</p>
                  <p className="text-xs text-muted-foreground">{log.details || log.action}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{moment(log.created_date).fromNow()}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}