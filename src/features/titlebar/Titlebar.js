import React, { useState, useRef, useEffect } from 'react';
import { VscLayoutSidebarLeft, VscLayoutPanel, VscLayoutSidebarRight, VscLayoutMenubar } from 'react-icons/vsc';
import { menus } from './menuData';
import { useTitlebarActions } from './titlebarActions';
import { useUI } from '../../context/UIContext';

const Titlebar = () => {
  const [activeMenu, setActiveMenu] = useState(null);
  const menuRef = useRef(null);
  const menuItems = Object.keys(menus);
  const { handleMenuAction } = useTitlebarActions();
  const { toggleTerminal, toggleSidebar, toggleRightSidebar, isSidebarOpen, isTerminalOpen, isRightSidebarOpen, autoSave } = useUI();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="titlebar" style={{ 
      display: 'flex', 
      alignItems: 'center', 
      height: '35px',
      padding: '0 10px',
      paddingRight: '140px',
      backgroundColor: 'var(--bg-app)', 
      color: 'var(--text-main)',
      borderBottom: '1px solid var(--border-color)',
      userSelect: 'none'
    }}>
      
      {/* Left Side: Logo and Menu Items */}
      <div className="titlebar-left" style={{ flex: 1, display: 'flex', alignItems: 'center' }} ref={menuRef}>
        <img src="/logo.png" alt="Lumina IDE" style={{ width: 18, height: 18, marginRight: 15 }} />
        
        <div style={{ display: 'flex', gap: '2px' }}>
          {menuItems.map(item => (
            <div key={item} style={{ position: 'relative' }}>
              <div 
                style={{
                  padding: '6px 10px',
                  color: activeMenu === item ? '#ffffff' : '#cccccc',
                  backgroundColor: activeMenu === item ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  fontSize: '13px',
                  cursor: 'pointer',
                  borderRadius: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.1s'
                }}
                onMouseOver={(e) => {
                  if (activeMenu && activeMenu !== item) {
                    setActiveMenu(item);
                  } else if (!activeMenu) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.color = '#ffffff';
                  }
                }}
                onMouseOut={(e) => {
                  if (!activeMenu) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#cccccc';
                  }
                }}
                onClick={() => setActiveMenu(activeMenu === item ? null : item)}
              >
                {item}
              </div>

              {activeMenu === item && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  backgroundColor: '#1e1e1e',
                  border: '1px solid #333',
                  borderRadius: '5px',
                  padding: '5px 0',
                  minWidth: '280px',
                  zIndex: 1000,
                  boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                  marginTop: '4px'
                }}>
                  {menus[item].map((menuItem, idx) => {
                    if (menuItem.type === 'divider') {
                      return <div key={idx} style={{ height: '1px', backgroundColor: '#333', margin: '5px 0' }} />;
                    }
                    
                    return (
                      <div key={idx} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 25px',
                        fontSize: '13px',
                        cursor: menuItem.disabled ? 'default' : 'pointer',
                        color: menuItem.disabled ? '#666' : '#cccccc',
                        position: 'relative'
                      }}
                      onMouseOver={(e) => {
                        if (!menuItem.disabled) {
                          e.currentTarget.style.backgroundColor = '#094771';
                          e.currentTarget.style.color = '#ffffff';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (!menuItem.disabled) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#cccccc';
                        }
                      }}
                      onClick={() => {
                        if (!menuItem.disabled && !menuItem.hasSub) {
                          setActiveMenu(null);
                          if (menuItem.actionId) {
                            handleMenuAction(menuItem.actionId);
                          }
                        }
                      }}
                      >
                        {(menuItem.checked || (menuItem.actionId === 'file_auto_save' && autoSave)) && (
                          <span style={{ position: 'absolute', left: '8px' }}>✓</span>
                        )}
                        <span>{menuItem.label}</span>
                        {menuItem.shortcut && (
                          <span style={{ color: menuItem.disabled ? '#555' : '#888', marginLeft: '20px' }}>
                            {menuItem.shortcut}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Center: App Name */}
      <div className="titlebar-center" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <span style={{ fontWeight: 500, fontSize: '13px', color: '#999999' }}>Lumina IDE</span>
      </div>

      {/* Right Side: Layout Controls */}
      <div className="titlebar-right" style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px' }}>
        <div className="layout-controls" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#cccccc' }}>
          <VscLayoutSidebarLeft size={16} style={{ cursor: 'pointer', color: isSidebarOpen ? '#ffffff' : '#666666' }} title="Toggle Primary Side Bar" onClick={toggleSidebar} onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'} onMouseOut={(e) => e.currentTarget.style.color = isSidebarOpen ? '#ffffff' : '#666666'} />
          <VscLayoutPanel size={16} style={{ cursor: 'pointer', color: isTerminalOpen ? '#ffffff' : '#666666' }} title="Toggle Panel" onClick={toggleTerminal} onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'} onMouseOut={(e) => e.currentTarget.style.color = isTerminalOpen ? '#ffffff' : '#666666'} />
          <VscLayoutSidebarRight size={16} style={{ cursor: 'pointer', color: isRightSidebarOpen ? '#ffffff' : '#666666' }} title="Toggle Secondary Side Bar" onClick={toggleRightSidebar} onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'} onMouseOut={(e) => e.currentTarget.style.color = isRightSidebarOpen ? '#ffffff' : '#666666'} />
          <VscLayoutMenubar size={16} style={{ cursor: 'pointer', color: '#666666' }} title="Reset Layout" onClick={() => {
            if (!isSidebarOpen) toggleSidebar();
            if (!isTerminalOpen) toggleTerminal();
            if (isRightSidebarOpen) toggleRightSidebar();
          }} onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'} onMouseOut={(e) => e.currentTarget.style.color = '#666666'} />
        </div>
      </div>
    </div>
  );
};

export default Titlebar;
