import React, { useState, useEffect } from 'react';
import useFileStore from '../store/fileStore';
import api from '../services/api';
import { FaFile, FaFolder, FaFolderOpen, FaDownload, FaTrash, FaUser, FaCalendarAlt, FaHdd, FaSyncAlt, FaChevronRight } from 'react-icons/fa';

const FileList = ({ endpoint, title, canDelete = false }) => {
  const {
    files = [],
    loading = false,
    error = null,
    fetchMyFiles,
    fetchAllFiles,
    deleteFile: deleteFileFromStore
  } = useFileStore();

  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(null);

  useEffect(() => {
    // Fetch folders
    const fetchFolders = async () => {
      try {
        const folderEndpoint = endpoint === '/files/my-files' ? '/files/my-folders' : '/files/all-folders';
        const response = await api.get(folderEndpoint);
        setFolders(response.data.folders || []);
      } catch (error) {
        console.error('Failed to fetch folders:', error);
      }
    };

    fetchFolders();
  }, [endpoint]);

  const [displayedFiles, setDisplayedFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  // Check if this is admin view for all files (should only show folders)
  const isAdminAllFilesView = endpoint === '/files/all-files';

  useEffect(() => {
    // Only fetch files if not in admin all-files view (where we only show folders)
    if (isAdminAllFilesView && !selectedFolderId) {
      setDisplayedFiles([]);
      setLoadingFiles(false);
      return;
    }

    const fetchFiles = async () => {
      let url = endpoint;
      if (selectedFolderId) {
        url += `?folderId=${selectedFolderId}`;
      }

      try {
        setLoadingFiles(true);
        const response = await api.get(url);
        setDisplayedFiles(response.data.files || []);
      } catch (error) {
        console.error('Failed to fetch files:', error);
        const errorMessage = error.response?.data?.message ||
          error.message ||
          'Failed to fetch files';
        console.error('Error details:', {
          status: error.response?.status,
          message: errorMessage,
          endpoint: url
        });
        // Don't show alert for every error - just log it
        // window.alert(`Failed to fetch files: ${errorMessage}`);
      } finally {
        setLoadingFiles(false);
      }
    };

    fetchFiles();
  }, [endpoint, selectedFolderId, isAdminAllFilesView]);

  // Safety check for functions - moved after hooks
  if (!fetchMyFiles || !fetchAllFiles || !deleteFileFromStore) {
    console.error('FileList: Missing required functions from store');
    return <div>Error: Store functions not available</div>;
  }

  const handleDownload = async (fileId, fileName) => {
    try {
      // Use the api instance with responseType blob for file downloads
      // The Authorization header is automatically added by the interceptor
      const response = await api.get(`/files/download/${fileId}`, {
        responseType: 'blob'
      });

      // Create object URL from blob
      const url = window.URL.createObjectURL(response.data);

      // Create download link
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = fileName || 'download';
      document.body.appendChild(downloadLink);
      downloadLink.click();

      // Clean up
      document.body.removeChild(downloadLink);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Download error:', error);
      // Try to parse error message from blob response if possible
      let errorMessage = 'Failed to download file';
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const json = JSON.parse(text);
          errorMessage = json.message || errorMessage;
        } catch {
          errorMessage = error.response?.statusText || errorMessage;
        }
      } else {
        errorMessage = error.response?.data?.message || error.message || errorMessage;
      }
      window.alert(errorMessage);
    }
  };

  const handleDelete = async (fileId) => {
    if (!canDelete) {
      window.alert('You do not have permission to delete files');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      await api.delete(`/files/delete/${fileId}`);
      window.alert('File deleted successfully');
      // Refresh files after deletion
      const url = selectedFolderId ? `${endpoint}?folderId=${selectedFolderId}` : endpoint;
      const response = await api.get(url);
      setDisplayedFiles(response.data.files || []);
    } catch (error) {
      window.alert(error.response?.data?.message || 'Failed to delete file');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (fileType) => {
    // You can expand this to show different icons based on file type
    return <FaFile className="text-lg text-gray-600" />;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => {
            if (endpoint === '/files/my-files') {
              fetchMyFiles();
            } else if (endpoint === '/files/all-files') {
              fetchAllFiles();
            }
          }}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const handleFolderClick = (folderId) => {
    setSelectedFolderId(folderId);
  };

  const handleBackClick = () => {
    setSelectedFolderId(null);
  };

  const groupedFiles = displayedFiles.reduce((acc, file) => {
    const folderId = file.folder_id || 'root';
    if (!acc[folderId]) {
      acc[folderId] = {
        folder: file.folder || null,
        files: []
      };
    }
    acc[folderId].files.push(file);
    return acc;
  }, {});

  // Separate root files and folder files
  const rootFiles = groupedFiles['root']?.files || [];
  const folderFiles = Object.entries(groupedFiles).filter(([id]) => id !== 'root');

  if (loadingFiles) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          {selectedFolderId && (
            <button
              onClick={handleBackClick}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
            >
              <span className="mr-1">←</span>
              Back
            </button>
          )}
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedFolderId
              ? `Files in "${folders.find(f => f.id === parseInt(selectedFolderId))?.folder_name || 'Folder'}"`
              : title}
          </h2>
        </div>
        <button
          onClick={() => {
            setSelectedFolderId(null);
            window.location.reload();
          }}
          className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
        >
          <FaSyncAlt className="mr-2" />
          Refresh
        </button>
      </div>

      {!selectedFolderId && folders.length > 0 && (
        <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <FaFolderOpen className="mr-2" />
              {isAdminAllFilesView ? 'All Folders' : 'Folders'}
            </h3>
          </div>
          <ul className="divide-y divide-gray-200">
            {folders.map((folder) => {
              const folderFileCount = displayedFiles.filter(f => f.folder_id === folder.id).length;
              return (
                <li
                  key={folder.id}
                  onClick={() => handleFolderClick(folder.id)}
                  className="px-6 py-4 hover:bg-indigo-50 cursor-pointer transition-colors duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg">
                        <FaFolder className="text-2xl text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{folder.folder_name}</p>
                        {!isAdminAllFilesView && (
                          <p className="text-xs text-gray-500 mt-1">
                            {folderFileCount} {folderFileCount === 1 ? 'file' : 'files'}
                          </p>
                        )}
                        {isAdminAllFilesView && folder.user && (
                          <p className="text-xs text-gray-500 mt-1">
                            <FaUser className="inline mr-1" /> {folder.user.username || folder.user.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <FaChevronRight className="text-gray-400 text-xl" />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {!selectedFolderId && folders.length === 0 && !loadingFiles && (
        <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
          <div className="mx-auto h-16 w-16 text-gray-400 mb-4 flex items-center justify-center">
            <FaFolder className="text-5xl" />
          </div>
          <p className="text-gray-600 font-medium">No folders found</p>
          <p className="text-sm text-gray-500 mt-2">Create your first folder to get started</p>
        </div>
      )}

      {/* Only show files list if not in admin all-files view (or if a folder is selected) */}
      {!isAdminAllFilesView || selectedFolderId ? (
        displayedFiles.length === 0 ? (
          <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
            <div className="mx-auto h-16 w-16 text-gray-400 mb-4 flex items-center justify-center">
              <FaFile className="text-5xl" />
            </div>
            <p className="text-gray-600 font-medium">No files found</p>
            <p className="text-sm text-gray-500 mt-2">Upload files to see them here</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <FaFile className="mr-2" />
                Files ({displayedFiles.length})
              </h3>
            </div>
            <ul className="divide-y divide-gray-200">
              {displayedFiles.map((file) => (
                <li key={file.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1 min-w-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex-shrink-0">
                        {getFileIcon(file.file_type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {file.original_name}
                        </p>
                        <div className="flex items-center flex-wrap gap-3 mt-1.5 text-xs text-gray-500">
                          <span className="flex items-center bg-gray-100 px-2 py-1 rounded">
                            <FaHdd className="mr-1" />
                            {formatFileSize(file.file_size)}
                          </span>
                          <span className="flex items-center bg-gray-100 px-2 py-1 rounded">
                            <FaCalendarAlt className="mr-1" />
                            {formatDate(file.created_at)}
                          </span>
                          {file.username && (
                            <span className="flex items-center bg-gray-100 px-2 py-1 rounded">
                              <FaUser className="mr-1" />
                              {file.username}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                      <button
                        onClick={() => handleDownload(file.id, file.original_name)}
                        className="p-2.5 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                        title="Download"
                      >
                        <FaDownload />
                      </button>
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(file.id)}
                          className="p-2.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )
      ) : null}
    </div>
  );
};

export default FileList;
