import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FaFolder, FaFolderOpen, FaFile, FaDownload, FaPlus, FaCalendarAlt, FaHdd, FaChevronRight } from 'react-icons/fa';

const FolderManagement = () => {
    const [folders, setFolders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [folderName, setFolderName] = useState('');
    const [error, setError] = useState('');
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [folderFiles, setFolderFiles] = useState([]);
    const [loadingFiles, setLoadingFiles] = useState(false);
    const [allFiles, setAllFiles] = useState([]);

    useEffect(() => {
        fetchFolders();
        // Fetch files asynchronously without blocking
        fetchAllFiles().catch(error => {
            // Silently fail - file count is not critical for folder list
            console.error('Failed to fetch files for count:', error);
        });
    }, []);

    const fetchAllFiles = async () => {
        try {
            const response = await api.get('/files/my-files');
            setAllFiles(response.data.files || []);
            return response.data.files || [];
        } catch (error) {
            // Don't show error to user - just log it
            console.error('Failed to fetch files:', error);
            setAllFiles([]); // Set empty array on error
            return [];
        }
    };

    const fetchFolders = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await api.get('/files/my-folders');
            setFolders(response.data.folders || []);
        } catch (error) {
            console.error('Failed to fetch folders:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch folders';
            setError(errorMessage);
            // Only show alert for critical errors
            if (error.response?.status !== 429) {
                console.error('Folder fetch error:', errorMessage);
                // window.alert(`Failed to fetch folders: ${errorMessage}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCreateFolder = async (e) => {
        e.preventDefault();
        if (!folderName.trim()) {
            window.alert('Please enter a folder name');
            return;
        }

        try {
            setError('');
            await api.post('/files/create-folder', { folderName: folderName.trim() });
            window.alert('Folder created successfully');
            setFolderName('');
            setShowCreateForm(false);
            fetchFolders();
            // Refresh file list to update counts (non-blocking)
            fetchAllFiles().catch(err => {
                console.error('Failed to refresh file count:', err);
                // Don't block folder creation if this fails
            });
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.message || 'Failed to create folder';
            setError(errorMessage);
            window.alert(errorMessage);
        }
    };

    const handleFolderClick = async (folder) => {
        setSelectedFolder(folder);
        setLoadingFiles(true);
        try {
            const response = await api.get(`/files/my-files?folderId=${folder.id}`);
            setFolderFiles(response.data.files || []);
        } catch (error) {
            window.alert('Failed to fetch files in folder');
            setFolderFiles([]);
        } finally {
            setLoadingFiles(false);
        }
    };

    const handleBackToFolders = () => {
        setSelectedFolder(null);
        setFolderFiles([]);
        // Refresh file list to update counts (non-blocking)
        fetchAllFiles().catch(err => {
            console.error('Failed to refresh file count:', err);
            // Don't block navigation if this fails
        });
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

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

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

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    // If a folder is selected, show files in that folder
    if (selectedFolder) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={handleBackToFolders}
                            className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                        >
                            ← Back to Folders
                        </button>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Files in "{selectedFolder.folder_name}"
                        </h2>
                    </div>
                </div>

                {loadingFiles ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : folderFiles.length === 0 ? (
                    <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
                        <div className="mx-auto h-16 w-16 text-gray-400 mb-4 flex items-center justify-center">
                            <FaFile className="text-5xl" />
                        </div>
                        <p className="text-gray-600 font-medium">No files found in this folder</p>
                        <p className="text-sm text-gray-500 mt-2">Upload files to see them here</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                <FaFile className="mr-2" />
                                Files ({folderFiles.length})
                            </h3>
                        </div>
                        <ul className="divide-y divide-gray-200">
                            {folderFiles.map((file) => (
                                <li key={file.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4 flex-1 min-w-0">
                                            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex-shrink-0">
                                                <FaFile className="text-lg text-gray-600" />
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
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">My Folders</h2>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                    <FaPlus />
                    <span>Create Folder</span>
                </button>
            </div>

            {showCreateForm && (
                <div className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Folder</h3>
                    <form onSubmit={handleCreateFolder} className="space-y-4">
                        <div>
                            <label htmlFor="folderName" className="block text-sm font-medium text-gray-700">
                                Folder Name
                            </label>
                            <input
                                type="text"
                                name="folderName"
                                id="folderName"
                                required
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                placeholder="Enter folder name"
                            />
                        </div>
                        <div className="flex space-x-3">
                            <button
                                type="submit"
                                className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Create Folder
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowCreateForm(false);
                                    setFolderName('');
                                    setError('');
                                }}
                                className="flex-1 flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancel
                            </button>
                        </div>
                        {error && (
                            <p className="text-sm text-red-600">{error}</p>
                        )}
                    </form>
                </div>
            )}

            {folders.length === 0 ? (
                <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
                    <div className="mx-auto h-16 w-16 text-gray-400 mb-4 flex items-center justify-center">
                        <FaFolder className="text-5xl" />
                    </div>
                    <p className="text-gray-600 font-medium">No folders found</p>
                    <p className="text-sm text-gray-500 mt-2">Create your first folder to organize your files!</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                            <FaFolderOpen className="mr-2" />
                            Folders ({folders.length})
                        </h3>
                    </div>
                    <ul className="divide-y divide-gray-200">
                        {folders.map((folder) => {
                            const fileCount = allFiles.length > 0
                                ? allFiles.filter(file => file.folder_id === folder.id).length
                                : null;
                            return (
                                <li
                                    key={folder.id}
                                    onClick={() => handleFolderClick(folder)}
                                    className="px-6 py-4 hover:bg-indigo-50 cursor-pointer transition-colors duration-200"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg">
                                                <FaFolder className="text-2xl text-indigo-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {folder.folder_name}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {fileCount !== null ? `${fileCount} ${fileCount === 1 ? 'file' : 'files'} • ` : ''}Created: {formatDate(folder.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <FaChevronRight className="text-gray-400 text-xl" />
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default FolderManagement;
