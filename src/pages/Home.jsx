import React, { useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useFileWorkspace } from '@/lib/useFileWorkspace';
import Sidebar from '@/components/workspace/Sidebar';
import TopBar from '@/components/workspace/TopBar';
import Breadcrumbs from '@/components/workspace/Breadcrumbs';
import FileCard from '@/components/workspace/FileCard';
import ContextMenu from '@/components/workspace/ContextMenu';
import FilePreviewPanel from '@/components/workspace/FilePreviewPanel';
import CreateFolderDialog from '@/components/workspace/CreateFolderDialog';
import RenameDialog from '@/components/workspace/RenameDialog';
import MoveDialog from '@/components/workspace/MoveDialog';
import ConfirmDialog from '@/components/workspace/ConfirmDialog';
import UploadArea from '@/components/workspace/UploadArea';
import AIOrganizer from '@/components/workspace/AIOrganizer';
import TrashView from '@/components/workspace/TrashView';
import RecentView from '@/components/workspace/RecentView';
import FavoritesView from '@/components/workspace/FavoritesView';
import ActivityView from '@/components/workspace/ActivityView';
import SettingsView from '@/components/workspace/SettingsView';
import { FolderPlus, FileUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  const ws = useFileWorkspace();
  const [activeSection, setActiveSection] = useState('home');
  const [darkMode, setDarkMode] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [previewIsFolder, setPreviewIsFolder] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [renameItem, setRenameItem] = useState(null);
  const [renameIsFolder, setRenameIsFolder] = useState(false);
  const [moveItem, setMoveItem] = useState(null);
  const [moveIsFolder, setMoveIsFolder] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }, []);

  const handleSectionChange = (section) => {
    setActiveSection(section);
    if (section === 'home') ws.setCurrentFolderId(null);
    setPreviewItem(null);
    ws.setSelectedItems([]);
  };

  const handleFolderClick = (folderId) => {
    ws.setCurrentFolderId(folderId);
    setActiveSection('home');
    setPreviewItem(null);
    ws.setSelectedItems([]);
  };

  const handleItemClick = (item, isFolder, e) => {
    if (e?.ctrlKey || e?.metaKey) {
      ws.setSelectedItems(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id]);
    } else {
      ws.setSelectedItems([item.id]);
      setPreviewItem(item);
      setPreviewIsFolder(isFolder);
    }
  };

  const handleDoubleClick = (item, isFolder) => {
    if (isFolder) handleFolderClick(item.id);
    else if (item.file_url) window.open(item.file_url, '_blank');
  };

  const handleContextMenu = (e, item, isFolder) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, item, isFolder });
  };

  const handleContextAction = async (action, item, isFolder) => {
    const entity = isFolder ? base44.entities.Folder : base44.entities.File;
    switch (action) {
      case 'open':
        handleFolderClick(item.id);
        break;
      case 'rename':
        setRenameItem(item);
        setRenameIsFolder(isFolder);
        break;
      case 'delete':
        setDeleteConfirm({ item, isFolder });
        break;
      case 'copy': {
        const copy = { ...item };
        delete copy.id; delete copy.created_date; delete copy.updated_date; delete copy.created_by_id;
        copy.name = `${item.name} (copy)`;
        await entity.create(copy);
        await ws.logActivity('copy', isFolder ? 'folder' : 'file', item.name, item.id, `Duplicated ${item.name}`);
        ws.loadData();
        break;
      }
      case 'move':
        setMoveItem(item);
        setMoveIsFolder(isFolder);
        break;
      case 'favorite':
        await entity.update(item.id, { is_favorite: true });
        await ws.logActivity('favorite', isFolder ? 'folder' : 'file', item.name, item.id, `Favorited ${item.name}`);
        ws.loadData();
        break;
      case 'unfavorite':
        await entity.update(item.id, { is_favorite: false });
        await ws.logActivity('unfavorite', isFolder ? 'folder' : 'file', item.name, item.id, `Unfavorited ${item.name}`);
        ws.loadData();
        break;
      case 'details':
        setPreviewItem(item);
        setPreviewIsFolder(isFolder);
        break;
      case 'download':
        if (item.file_url) window.open(item.file_url, '_blank');
        break;
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    const { item, isFolder } = deleteConfirm;
    const entity = isFolder ? base44.entities.Folder : base44.entities.File;
    await entity.update(item.id, { is_deleted: true, deleted_at: new Date().toISOString() });
    await ws.logActivity('delete', isFolder ? 'folder' : 'file', item.name, item.id, `Moved ${item.name} to trash`);
    setDeleteConfirm(null);
    setPreviewItem(null);
    ws.loadData();
  };

  const handleCreateFolder = async (name) => {
    const folder = await base44.entities.Folder.create({ name, parent_id: ws.currentFolderId || undefined });
    await ws.logActivity('create', 'folder', name, folder.id, `Created folder ${name}`);
    ws.loadData();
  };

  const handleRename = async (newName) => {
    const entity = renameIsFolder ? base44.entities.Folder : base44.entities.File;
    await entity.update(renameItem.id, { name: newName });
    await ws.logActivity('rename', renameIsFolder ? 'folder' : 'file', newName, renameItem.id, `Renamed to ${newName}`);
    setRenameItem(null);
    ws.loadData();
  };

  const handleMove = async (targetFolderId) => {
    const entity = moveIsFolder ? base44.entities.Folder : base44.entities.File;
    const field = moveIsFolder ? 'parent_id' : 'folder_id';
    await entity.update(moveItem.id, { [field]: targetFolderId || null });
    await ws.logActivity('move', moveIsFolder ? 'folder' : 'file', moveItem.name, moveItem.id, `Moved ${moveItem.name}`);
    setMoveItem(null);
    ws.loadData();
  };

  const handleToggleFavorite = async (item, isFolder) => {
    const entity = isFolder ? base44.entities.Folder : base44.entities.File;
    await entity.update(item.id, { is_favorite: !item.is_favorite });
    await ws.logActivity(item.is_favorite ? 'unfavorite' : 'favorite', isFolder ? 'folder' : 'file', item.name, item.id);
    ws.loadData();
  };

  if (ws.loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  const renderMainContent = () => {
    if (activeSection === 'trash') {
      return <TrashView trashFiles={ws.trashFiles} trashFolders={ws.trashFolders} onRefresh={ws.loadData} logActivity={ws.logActivity} viewMode={ws.viewMode} />;
    }
    if (activeSection === 'recent') {
      return <RecentView recentFiles={ws.recentFiles} onFileClick={(f, e) => handleItemClick(f, false, e)} onFileDoubleClick={(f) => handleDoubleClick(f, false)} onContextMenu={(e, f) => handleContextMenu(e, f, false)} viewMode={ws.viewMode} selectedItems={ws.selectedItems} />;
    }
    if (activeSection === 'favorites') {
      return <FavoritesView favoriteFiles={ws.favoriteFiles} favoriteFolders={ws.favoriteFolders} onItemClick={handleItemClick} onItemDoubleClick={handleDoubleClick} onContextMenu={handleContextMenu} viewMode={ws.viewMode} selectedItems={ws.selectedItems} />;
    }
    if (activeSection === 'activity') return <ActivityView />;
    if (activeSection === 'settings') {
      return <SettingsView viewMode={ws.viewMode} onViewModeChange={ws.setViewMode} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} sortBy={ws.sortBy} onSortByChange={ws.setSortBy} />;
    }

    // Home / folder view
    const breadcrumbs = ws.getBreadcrumbs();
    const hasItems = ws.currentFolders.length > 0 || ws.currentFiles.length > 0;

    return (
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-1 flex items-center justify-between">
          <Breadcrumbs items={breadcrumbs} onNavigate={(id) => { ws.setCurrentFolderId(id); setPreviewItem(null); }} />
          <div className="flex items-center gap-2">
            <UploadArea currentFolderId={ws.currentFolderId} onUploadComplete={ws.loadData} logActivity={ws.logActivity} />
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => setShowCreateFolder(true)}>
              <FolderPlus className="w-3.5 h-3.5" />
              New Folder
            </Button>
          </div>
        </div>
        <div className="p-4">
          {!hasItems ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <FileUp className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm font-medium mb-1">This folder is empty</p>
              <p className="text-xs">Upload files or create a new folder to get started</p>
            </div>
          ) : (
            <div className={ws.viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1' : 'space-y-0.5'}>
              {ws.currentFolders.map(folder => (
                <FileCard
                  key={folder.id} item={folder} isFolder isSelected={ws.selectedItems.includes(folder.id)}
                  onClick={(e) => handleItemClick(folder, true, e)}
                  onDoubleClick={() => handleDoubleClick(folder, true)}
                  onContextMenu={(e) => handleContextMenu(e, folder, true)}
                  viewMode={ws.viewMode}
                />
              ))}
              {ws.currentFiles.map(file => (
                <FileCard
                  key={file.id} item={file} isFolder={false} isSelected={ws.selectedItems.includes(file.id)}
                  onClick={(e) => handleItemClick(file, false, e)}
                  onDoubleClick={() => handleDoubleClick(file, false)}
                  onContextMenu={(e) => handleContextMenu(e, file, false)}
                  viewMode={ws.viewMode}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen flex overflow-hidden bg-background" onClick={() => { setContextMenu(null); }}>
      <Sidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        folders={ws.allFolders.filter(f => !f.is_deleted)}
        onFolderClick={handleFolderClick}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          searchQuery={ws.searchQuery} onSearchChange={ws.setSearchQuery}
          viewMode={ws.viewMode} onViewModeChange={ws.setViewMode}
          sortBy={ws.sortBy} onSortByChange={ws.setSortBy}
          darkMode={darkMode} onToggleDarkMode={toggleDarkMode}
        />

        <div className="flex-1 flex min-h-0">
          {activeSection === 'ai' ? (
            <div className="flex-1">
              <AIOrganizer files={ws.allFiles} folders={ws.allFolders} onRefresh={ws.loadData} logActivity={ws.logActivity} />
            </div>
          ) : (
            renderMainContent()
          )}

          {previewItem && activeSection !== 'ai' && (
            <FilePreviewPanel
              item={previewItem}
              isFolder={previewIsFolder}
              onClose={() => setPreviewItem(null)}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
        </div>
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x} y={contextMenu.y}
          item={contextMenu.item} isFolder={contextMenu.isFolder}
          onClose={() => setContextMenu(null)}
          onAction={handleContextAction}
        />
      )}

      <CreateFolderDialog open={showCreateFolder} onClose={() => setShowCreateFolder(false)} onCreate={handleCreateFolder} />
      <RenameDialog open={!!renameItem} onClose={() => setRenameItem(null)} item={renameItem} onRename={handleRename} />
      <MoveDialog open={!!moveItem} onClose={() => setMoveItem(null)} folders={ws.allFolders} onMove={handleMove} />
      <ConfirmDialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Move to Trash?"
        description={`"${deleteConfirm?.item?.name}" will be moved to trash. You can restore it later.`}
        confirmLabel="Move to Trash"
        onConfirm={handleDelete}
        destructive
      />
    </div>
  );
}