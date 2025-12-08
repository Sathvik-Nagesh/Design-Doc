import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { History, Search, Trash2, Plus, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface HistoryItem {
  id: string;
  title: string;
  date: string;
  content: string;
  targetDir?: string;
}

interface HistorySidebarProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onNewDesign: () => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({
  history,
  onSelect,
  onDelete,
  onNewDesign,
  isCollapsed,
  toggleCollapse
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = history.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-30 shadow-sm",
        isCollapsed ? "w-[70px]" : "w-80"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        {!isCollapsed && (
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2 animate-in fade-in duration-300">
            <History className="h-5 w-5 text-slate-500" />
            History
          </h2>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleCollapse}
          className={cn(
            "text-slate-400 hover:text-slate-600",
            isCollapsed ? "mx-auto" : ""
          )}
        >
          {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      {/* Search and New Design */}
      {!isCollapsed && (
        <div className="p-4 border-b border-slate-200 animate-in fade-in duration-300">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search history..."
              className="pl-9 pr-3 py-2 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            className="w-full justify-start"
            variant="outline"
            onClick={onNewDesign}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Design
          </Button>
        </div>
      )}

      {/* History List */}
      <div className="flex-1 px-2 py-2 overflow-y-auto">
        <div className="space-y-1">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-8 px-4">
              {!isCollapsed && (
                <p className="text-sm text-slate-400">No documents found</p>
              )}
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="group flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer relative"
                onClick={() => onSelect(item)}
                title={item.title}
              >
                <div className="flex-shrink-0 h-8 w-8 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:border-blue-200 group-hover:text-blue-600 transition-colors">
                  <FileText className="h-4 w-4" />
                </div>

                {!isCollapsed && (
                  <div className="flex-1 min-w-0 text-left animate-in fade-in duration-300">
                    <p className="text-sm font-medium text-slate-700 truncate group-hover:text-slate-900">
                      {item.title || 'Untitled Doc'}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {item.date}
                    </p>
                  </div>
                )}

                {!isCollapsed && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 hover:bg-red-50 hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer Toggle (only visible when collapsed to expand back) */}
      {isCollapsed && (
        <div className="p-4 border-t border-slate-100 flex justify-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            className="text-slate-400 hover:text-slate-600"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      )}
    </aside>
  );
};

export default HistorySidebar;
