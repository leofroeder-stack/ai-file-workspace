import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

export function useFileWorkspace() {
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [allFiles, allFolders] = await Promise.all([
        base44.entities.File.list(),
        base44.entities.Folder.list(),
      ]);
      setFiles(allFiles);
      setFolders(allFolders);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const currentFiles = files.filter(f => !f.is_deleted && f.folder_id === (currentFolderId || undefined) && (!currentFolderId ? !f.folder_id : true));
  const currentFolders = folders.filter(f => !f.is_deleted && f.parent_id === (currentFolderId || undefined) && (!currentFolderId ? !f.parent_id : true));

  const filteredFiles = searchQuery
    ? currentFiles.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()) || (f.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
    : currentFiles;

  const filteredFolders = searchQuery
    ? currentFolders.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : currentFolders;

  const sortItems = (items) => {
    return [...items].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = (a.name || '').localeCompare(b.name || '');
      else if (sortBy === 'date') cmp = new Date(a.created_date) - new Date(b.created_date);
      else if (sortBy === 'size') cmp = (a.size || 0) - (b.size || 0);
      else if (sortBy === 'type') cmp = (a.file_type || '').localeCompare(b.file_type || '');
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  };

  const logActivity = async (action, targetType, targetName, targetId, details) => {
    await base44.entities.ActivityLog.create({ action, target_type: targetType, target_name: targetName, target_id: targetId, details });
  };

  const getBreadcrumbs = useCallback(() => {
    const crumbs = [{ id: null, name: 'Home' }];
    if (!currentFolderId) return crumbs;
    let fid = currentFolderId;
    const trail = [];
    while (fid) {
      const folder = folders.find(f => f.id === fid);
      if (!folder) break;
      trail.unshift({ id: folder.id, name: folder.name });
      fid = folder.parent_id;
    }
    return [...crumbs, ...trail];
  }, [currentFolderId, folders]);

  return {
    files, folders, loading, currentFolderId, setCurrentFolderId,
    selectedItems, setSelectedItems, viewMode, setViewMode,
    searchQuery, setSearchQuery, sortBy, setSortBy, sortOrder, setSortOrder,
    currentFiles: sortItems(filteredFiles), currentFolders: sortItems(filteredFolders),
    allFiles: files, allFolders: folders,
    loadData, logActivity, getBreadcrumbs,
    trashFiles: files.filter(f => f.is_deleted),
    trashFolders: folders.filter(f => f.is_deleted),
    favoriteFiles: files.filter(f => f.is_favorite && !f.is_deleted),
    favoriteFolders: folders.filter(f => f.is_favorite && !f.is_deleted),
    recentFiles: files.filter(f => !f.is_deleted).sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date)).slice(0, 20),
  };
}