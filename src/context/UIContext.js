import React, { createContext, useState, useContext, useEffect } from 'react';

const UIContext = createContext();

export const UIProvider = ({ children }) => {
  // Global Layout State
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [activeActivity, setActiveActivity] = useState('explorer');

  // Global Editor State
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [fileContents, setFileContents] = useState({});
  const [workspaceRoot, setWorkspaceRoot] = useState(null);
  const [editorRef, setEditorRef] = useState(null);
  const [autoSave, setAutoSave] = useState(false);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getConfig().then(config => {
        if (config && config.lastWorkspace) {
          setWorkspaceRoot(config.lastWorkspace);
        }
      });
    }
  }, []);

  const openFile = async (filePath) => {
    if (!openFiles.includes(filePath)) {
      setOpenFiles([...openFiles, filePath]);
    }
    setActiveFile(filePath);
    
    // Fetch content if not in cache
    if (fileContents[filePath] === undefined && window.electronAPI) {
      const content = await window.electronAPI.readFile(filePath);
      setFileContents(prev => ({ ...prev, [filePath]: content || '' }));
    }
  };

  const closeFile = (filePath) => {
    const newOpenFiles = openFiles.filter(p => p !== filePath);
    setOpenFiles(newOpenFiles);
    
    if (activeFile === filePath) {
      if (newOpenFiles.length > 0) {
        // Switch to the previous tab
        const oldIndex = openFiles.indexOf(filePath);
        const newIndex = Math.max(0, oldIndex - 1);
        setActiveFile(newOpenFiles[newIndex]);
      } else {
        setActiveFile(null);
      }
    }
  };

  const updateFileContent = (filePath, content) => {
    setFileContents(prev => ({ ...prev, [filePath]: content }));
  };

  const toggleTerminal = () => setIsTerminalOpen(!isTerminalOpen);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleRightSidebar = () => setIsRightSidebarOpen(!isRightSidebarOpen);
  
  const setActivity = (activity) => {
    if (activeActivity === activity && isSidebarOpen) {
      setIsSidebarOpen(false);
    } else {
      setActiveActivity(activity);
      setIsSidebarOpen(true);
    }
  };

  return (
    <UIContext.Provider value={{
      isTerminalOpen, setIsTerminalOpen, toggleTerminal,
      isSidebarOpen, setIsSidebarOpen, toggleSidebar,
      isRightSidebarOpen, setIsRightSidebarOpen, toggleRightSidebar,
      activeActivity, setActiveActivity, setActivity,
      activeFile, setActiveFile,
      openFiles, openFile, closeFile,
      workspaceRoot, setWorkspaceRoot,
      fileContents, updateFileContent,
      editorRef, setEditorRef,
      autoSave, setAutoSave
    }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => useContext(UIContext);
