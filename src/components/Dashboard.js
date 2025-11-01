import React, { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import FileUpload from '../components/FileUpload';
import FileList from '../components/FileList';
import UserManagement from '../components/UserManagement';
import FolderManagement from '../components/FolderManagement';
import DebugComponent from '../components/DebugComponent';
import { FaFolder, FaUpload, FaFile, FaUsers, FaSignOutAlt } from 'react-icons/fa';

// Debug: Check component imports
console.log('Dashboard.js - Component imports:');
console.log('FileUpload:', FileUpload);
console.log('FileList:', FileList);
console.log('UserManagement:', UserManagement);
console.log('useAuthStore:', useAuthStore);

const Dashboard = () => {
  const { user, logout, isAdmin } = useAuthStore();
  const [activeTab, setActiveTab] = useState('upload');
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Safety check for required functions
  if (!logout || !isAdmin) {
    console.error('Dashboard: Missing required functions from store');
    return <div>Error: Store functions not available</div>;
  }

  const tabs = [
    { id: 'upload', name: 'Upload Files', icon: FaUpload },
    { id: 'my-files', name: 'My Files', icon: FaFile },
    { id: 'folders', name: 'My Folders', icon: FaFolder },
  ];

  if (isAdmin && isAdmin()) {
    tabs.push(
      { id: 'users', name: 'User Management', icon: FaUsers },
      { id: 'all-files', name: 'All Files', icon: FaFile }
    );
  }

  const handleLogout = () => {
    logout();
  };

  const refreshFiles = () => {
    // This will trigger a re-render of the FileList component
    // The FileList component will handle its own refresh logic
    console.log('Files refreshed');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-5">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-md">
                <FaFolder className="text-2xl text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  File Management System
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">Manage your files and folders</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-gray-900">{user?.username}</span>
                <span className="text-xs text-gray-500 capitalize">{user?.role}</span>
              </div>
              <div className="h-8 w-px bg-gray-300"></div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200 hover:shadow-md"
              >
                <FaSignOutAlt className="text-lg" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2 mb-8">
          <nav className="flex space-x-2 overflow-x-auto">
            {tabs.map((tab) => {
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200 ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md transform scale-105'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                >
                  {React.createElement(tab.icon, { className: 'text-lg' })}
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
          {activeTab === 'upload' && (
            <DebugComponent name="FileUpload">
              <FileUpload onUploadSuccess={refreshFiles} />
            </DebugComponent>
          )}

          {activeTab === 'my-files' && (
            <DebugComponent name="FileList-my-files">
              <FileList
                endpoint="/files/my-files"
                title="My Files"
                canDelete={false}
              />
            </DebugComponent>
          )}

          {activeTab === 'folders' && (
            <DebugComponent name="FolderManagement">
              <FolderManagement />
            </DebugComponent>
          )}

          {activeTab === 'users' && isAdmin && isAdmin() ? (
            <DebugComponent name="UserManagement">
              <UserManagement />
            </DebugComponent>
          ) : null}

          {activeTab === 'all-files' && isAdmin && isAdmin() ? (
            <DebugComponent name="FileList-all-files">
              <FileList
                endpoint="/files/all-files"
                title="All Files (Admin View)"
                canDelete={true}
              />
            </DebugComponent>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
