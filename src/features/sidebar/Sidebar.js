import React, { useState, useEffect } from 'react';
import { VscEllipsis } from 'react-icons/vsc';
import { useUI } from '../../context/UIContext';
import { FileTree } from './FileTree';

const Sidebar = () => {
  const { isSidebarOpen, workspaceRoot, setWorkspaceRoot } = useUI();
  const [rootItems, setRootItems] = useState([]);

  useEffect(() => {
    if (workspaceRoot && window.electronAPI) {
      window.electronAPI.readDir(workspaceRoot).then(items => {
        // Sort: directories first, then files
        items.sort((a, b) => {
          if (a.isDirectory === b.isDirectory) return a.name.localeCompare(b.name);
          return a.isDirectory ? -1 : 1;
        });
        setRootItems(items);
      });
    }
  }, [workspaceRoot]);

  if (!isSidebarOpen) return null;

  return (
    <div className="sidebar" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="sidebar-header" style={{ padding: '10px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '1px', color: '#cccccc' }}>EXPLORER</span>
        <VscEllipsis size={16} style={{ cursor: 'pointer', color: '#cccccc' }} />
      </div>

      <div className="sidebar-content" style={{ flex: 1, overflowY: 'auto', padding: '0 5px' }}>
        {!workspaceRoot ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999999', fontSize: '13px' }}>
            <p>You have not yet opened a folder.</p>
            <button 
              style={{ marginTop: '10px', padding: '6px 12px', backgroundColor: '#0e639c', color: 'white', border: 'none', borderRadius: '2px', cursor: 'pointer' }}
              onClick={() => {
                if (window.electronAPI) {
                  window.electronAPI.openFolder(workspaceRoot).then(folder => {
                    if (folder) {
                      setWorkspaceRoot(folder);
                    }
                  });
                }
              }}
            >
              Open Folder
            </button>
          </div>
        ) : (
          <div style={{ paddingTop: '5px' }}>
            <FileTree items={rootItems} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
