import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items, onNavigate }) {
  return (
    <div className="flex items-center gap-1 px-1 py-2 text-sm">
      {items.map((item, i) => (
        <React.Fragment key={item.id || 'home'}>
          {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
          <button
            onClick={() => onNavigate(item.id)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-secondary transition-colors ${
              i === items.length - 1 ? 'font-medium text-foreground' : 'text-muted-foreground'
            }`}
          >
            {i === 0 && <Home className="w-3.5 h-3.5" />}
            <span className="truncate max-w-32">{item.name}</span>
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}