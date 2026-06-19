export function getFileTypeFromName(name) {
  const ext = name.split('.').pop().toLowerCase();
  const map = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'],
    video: ['mp4', 'webm', 'mov', 'avi', 'mkv'],
    audio: ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac'],
    pdf: ['pdf'],
    document: ['doc', 'docx', 'odt', 'rtf'],
    spreadsheet: ['xls', 'xlsx', 'csv', 'ods'],
    text: ['txt', 'md', 'json', 'xml', 'html', 'css', 'js', 'py', 'java'],
    archive: ['zip', 'rar', '7z', 'tar', 'gz'],
  };
  for (const [type, exts] of Object.entries(map)) {
    if (exts.includes(ext)) return type;
  }
  return 'other';
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function getFileIcon(type) {
  const icons = {
    image: 'Image',
    video: 'Video',
    audio: 'Music',
    pdf: 'FileText',
    document: 'FileText',
    spreadsheet: 'Sheet',
    text: 'FileCode',
    archive: 'Archive',
    other: 'File',
  };
  return icons[type] || 'File';
}

export function getFileColor(type) {
  const colors = {
    image: 'text-pink-500',
    video: 'text-purple-500',
    audio: 'text-green-500',
    pdf: 'text-red-500',
    document: 'text-blue-500',
    spreadsheet: 'text-emerald-500',
    text: 'text-gray-500',
    archive: 'text-yellow-500',
    other: 'text-gray-400',
  };
  return colors[type] || 'text-gray-400';
}