import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { FaUpload, FaFolder, FaFolderOpen, FaFile, FaCheckCircle, FaTimesCircle, FaChartBar, FaInfoCircle } from 'react-icons/fa';

const FileUpload = ({ onUploadSuccess }) => {
  const { user } = useAuthStore();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [loadingFolders, setLoadingFolders] = useState(true);

  useEffect(() => {
    fetchFolders();
  }, []);

  const fetchFolders = async () => {
    try {
      setLoadingFolders(true);
      const response = await api.get('/files/my-folders');
      setFolders(response.data.folders || []);
    } catch (error) {
      console.error('Failed to fetch folders:', error);
    } finally {
      setLoadingFolders(false);
    }
  };

  const onDrop = async (acceptedFiles) => {
    setUploading(true);
    setUploadProgress(0);
    setUploadedFiles([]);

    try {
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        const formData = new FormData();
        formData.append('file', file);
        if (selectedFolderId) {
          formData.append('folderId', selectedFolderId);
        }

        try {
          const response = await api.post('/files/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploadProgress(progress);
            },
          });

          setUploadedFiles(prev => [...prev, {
            name: file.name,
            size: file.size,
            status: 'success'
          }]);

          window.alert(`${file.name} uploaded successfully`);
        } catch (error) {
          setUploadedFiles(prev => [...prev, {
            name: file.name,
            size: file.size,
            status: 'error',
            error: error.response?.data?.message || 'Upload failed'
          }]);

          window.alert(`Failed to upload ${file.name}`);
        }
      }

      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (error) {
      window.alert('Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    disabled: uploading
  });

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Files</h2>
        <p className="text-gray-600">Drag and drop files here or click to select files</p>
      </div>

      {/* Folder Selection */}
      <div className="bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <label htmlFor="folder-select" className="block text-sm font-semibold text-gray-700 mb-3">
          Select Folder <span className="text-gray-400 font-normal">(Optional)</span>
        </label>
        {loadingFolders ? (
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent"></div>
            <span className="text-sm text-gray-600">Loading folders...</span>
          </div>
        ) : (
          <select
            id="folder-select"
            value={selectedFolderId}
            onChange={(e) => setSelectedFolderId(e.target.value)}
            className="block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
          >
            <option value="">Root Folder</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.folder_name}
              </option>
            ))}
          </select>
        )}
        {folders.length === 0 && !loadingFolders && (
          <p className="mt-3 text-sm text-gray-500 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <span className="flex items-center"><FaInfoCircle className="mr-1 inline" /> No folders available. Create a folder first from the "My Folders" tab.</span>
          </p>
        )}
      </div>

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${isDragActive
          ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 scale-105 shadow-lg'
          : uploading
            ? 'border-gray-300 bg-gray-50 cursor-not-allowed opacity-75'
            : 'border-gray-300 bg-gradient-to-br from-gray-50 to-white hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md'
          }`}
      >
        <input {...getInputProps()} />
        <div className="mx-auto h-16 w-16 text-gray-400 mb-4 flex items-center justify-center transform transition-transform duration-300 hover:scale-110">
          <FaUpload className="text-5xl" />
        </div>
        {uploading ? (
          <div className="space-y-4">
            <p className="text-lg font-semibold text-gray-900">Uploading files...</p>
            <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-3 shadow-inner">
              <div
                className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full transition-all duration-300 shadow-sm"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-sm font-medium text-gray-600">{uploadProgress}% complete</p>
          </div>
        ) : isDragActive ? (
          <div>
            <p className="text-xl font-bold text-indigo-600 mb-2">Drop the files here</p>
            <p className="text-sm text-gray-500">Release to upload</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xl font-semibold text-gray-900 mb-2">
              Drag & drop files here
            </p>
            <p className="text-sm text-gray-500 mb-4">or</p>
            <button
              type="button"
              className="inline-flex items-center px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              Browse Files
            </button>
            <p className="text-xs text-gray-400 mt-4">
              Supports multiple files up to 10MB each
            </p>
          </div>
        )}
      </div>

      {uploadedFiles.length > 0 && (
        <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FaChartBar className="mr-2" />
            Upload Results
          </h3>
          <div className="space-y-3">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${file.status === 'success'
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
                  }`}
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <FaFile className="text-2xl flex-shrink-0 text-gray-600" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {file.status === 'success' ? (
                    <FaCheckCircle className="text-green-600 text-xl" title="Upload successful" />
                  ) : (
                    <FaTimesCircle className="text-red-600 text-xl" title="Upload failed" />
                  )}
                  {file.error && (
                    <span className="text-xs text-red-600 font-medium bg-red-100 px-2 py-1 rounded" title={file.error}>
                      Error
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
