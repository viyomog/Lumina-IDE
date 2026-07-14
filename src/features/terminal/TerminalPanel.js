import React, { useState, useEffect, useRef } from 'react';
import { VscTrash, VscSplitHorizontal, VscChevronUp, VscClose, VscAdd, VscChevronDown, VscTerminal, VscEllipsis, VscScreenFull } from 'react-icons/vsc';
import { useUI } from '../../context/UIContext';

import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

const TerminalPanel = () => {
  const { isTerminalOpen, workspaceRoot, toggleTerminal } = useUI();
  
  const [activeTab, setActiveTab] = useState('terminal');
  const [terminals, setTerminals] = useState([
    { id: 1, name: 'cmd', icon: <VscTerminal /> }
  ]);
  const [activeTerminalId, setActiveTerminalId] = useState(1);
  const [height, setHeight] = useState(220);
  const [isResizing, setIsResizing] = useState(false);

  // Xterm refs
  const terminalRef = useRef(null);
  const xtermInstance = useRef(null);
  const fitAddon = useRef(null);

  useEffect(() => {
    if (!isResizing) return;
    const handleMouseMove = (e) => {
      const newHeight = window.innerHeight - e.clientY - 30; // 30px for status bar
      if (newHeight > 100 && newHeight < window.innerHeight - 100) {
        setHeight(newHeight);
        if (fitAddon.current) {
          fitAddon.current.fit();
        }
      }
    };
    const handleMouseUp = () => setIsResizing(false);
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Initialize Xterm
  useEffect(() => {
    if (activeTab !== 'terminal' || !terminalRef.current || !window.electronAPI || !workspaceRoot) return;

    if (!xtermInstance.current) {
      const term = new Terminal({
        theme: {
          background: '#16151c',
          foreground: '#cccccc',
          cursor: '#cccccc'
        },
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        cursorBlink: true
      });

      const fit = new FitAddon();
      term.loadAddon(fit);
      
      term.open(terminalRef.current);
      fit.fit();
      
      xtermInstance.current = term;
      fitAddon.current = fit;

      // Handle user input in terminal
      term.onData((data) => {
        // Basic Local Echo (since we aren't using a native PTY)
        if (data === '\r') {
          // cmd.exe over pipes expects just \n to execute
          window.electronAPI.writeTerminal(activeTerminalId, '\n');
          term.write('\r\n');
        } else if (data === '\x7f') { 
          // Backspace
          window.electronAPI.writeTerminal(activeTerminalId, '\b');
          term.write('\b \b');
        } else {
          window.electronAPI.writeTerminal(activeTerminalId, data);
          term.write(data);
        }
      });

      // Start the background shell process
      window.electronAPI.startTerminal(activeTerminalId, workspaceRoot || '');

      // Force a prompt refresh to handle React StrictMode double-mounting
      setTimeout(() => {
        window.electronAPI.writeTerminal(activeTerminalId, '\r');
      }, 300);

      // Listen for shell output
      window.electronAPI.onTerminalData(activeTerminalId, (data) => {
        term.write(data);
      });

      // Handle resize events
      const handleResize = () => fit.fit();
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
        term.dispose();
        xtermInstance.current = null;
      };
    }
  }, [activeTab, activeTerminalId, workspaceRoot, isTerminalOpen]);

  // Refit when height changes
  useEffect(() => {
    if (fitAddon.current) {
      // Need a small timeout to let the flex layout settle
      setTimeout(() => fitAddon.current.fit(), 50);
    }
  }, [height, activeTab]);

  if (!isTerminalOpen) return null;

  const tabs = [
    { id: 'problems', label: 'PROBLEMS' },
    { id: 'output', label: 'OUTPUT' },
    { id: 'debug', label: 'DEBUG CONSOLE' },
    { id: 'terminal', label: 'TERMINAL' },
    { id: 'ports', label: 'PORTS' },
    { id: 'comments', label: 'COMMENTS' }
  ];

  const handleAddTerminal = () => {
    const newId = terminals.length ? Math.max(...terminals.map(t => t.id)) + 1 : 1;
    setTerminals([...terminals, { id: newId, name: 'cmd', icon: <VscTerminal /> }]);
    setActiveTerminalId(newId);
    
    // Cleanup old instance to force recreation for the new tab
    if (xtermInstance.current) {
      xtermInstance.current.dispose();
      xtermInstance.current = null;
    }
  };

  const handleDeleteTerminal = (id) => {
    const updated = terminals.filter(t => t.id !== id);
    setTerminals(updated);
    if (activeTerminalId === id && updated.length > 0) {
      setActiveTerminalId(updated[0].id);
      if (xtermInstance.current) {
        xtermInstance.current.dispose();
        xtermInstance.current = null;
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'problems':
        return <div className="terminal-main-area">No problems have been detected in the workspace.</div>;
      case 'output':
        return <div className="terminal-main-area">No output to show.</div>;
      case 'debug':
        return <div className="terminal-main-area">Please start a debug session to evaluate expressions.</div>;
      case 'ports':
        return <div className="terminal-main-area">No forwarded ports.</div>;
      case 'comments':
        return <div className="terminal-main-area">No comments in this workspace.</div>;
      case 'terminal':
      default:
        if (!workspaceRoot) {
          return (
            <div className="terminal-main-area" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <div style={{ textAlign: 'center' }}>
                <VscTerminal style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                <h3>No Workspace Opened</h3>
                <p>Please open a folder to start a terminal session.</p>
              </div>
            </div>
          );
        }
        
        if (!window.electronAPI) {
          return (
            <div className="terminal-main-area" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <div style={{ textAlign: 'center' }}>
                <VscTerminal style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                <h3>Terminal Unavailable in Web</h3>
                <p>The integrated terminal requires native system access. Please use the Lumina IDE Electron desktop app.</p>
              </div>
            </div>
          );
        }
        return (
          <div className="terminal-split-view">
            {/* The Xterm.js container */}
            <div 
              ref={terminalRef} 
              className="terminal-main-area" 
              style={{ overflow: 'hidden', padding: '10px' }} 
            />

            {terminals.length > 1 && (
              <div className="terminal-sidebar">
                {terminals.map(term => (
                  <div 
                    key={term.id} 
                    className={`term-session-item ${activeTerminalId === term.id ? 'active' : ''}`}
                    onClick={() => {
                      if (activeTerminalId !== term.id) {
                        setActiveTerminalId(term.id);
                        if (xtermInstance.current) {
                          xtermInstance.current.dispose();
                          xtermInstance.current = null;
                        }
                      }
                    }}
                  >
                    <div className="term-session-left">
                      <span style={{ fontSize: '14px' }}>&gt;_</span>
                      <span>{term.name}</span>
                    </div>
                    <div className="term-session-actions">
                      <VscSplitHorizontal onClick={(e) => { e.stopPropagation(); }} />
                      <VscTrash onClick={(e) => { e.stopPropagation(); handleDeleteTerminal(term.id); }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="terminal-panel" style={{ height: `${height}px`, position: 'relative' }}>
      <div 
        style={{ height: '4px', cursor: 'row-resize', position: 'absolute', top: '-2px', left: 0, right: 0, zIndex: 10 }}
        onMouseDown={(e) => { e.preventDefault(); setIsResizing(true); }}
      />
      <div className="panel-tabs" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex' }}>
          {tabs.map(tab => (
            <div 
              key={tab.id}
              className={`panel-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', paddingRight: '15px' }}>
          {activeTab === 'terminal' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer' }} onClick={handleAddTerminal}>
                <VscAdd />
                <VscChevronDown style={{ fontSize: '14px' }} />
              </div>
              <VscEllipsis style={{ cursor: 'pointer', fontSize: '16px' }} />
            </>
          )}
          <VscScreenFull style={{ cursor: 'pointer' }} />
          <VscClose style={{ cursor: 'pointer', fontSize: '16px' }} onClick={toggleTerminal} />
        </div>
      </div>
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default TerminalPanel;
