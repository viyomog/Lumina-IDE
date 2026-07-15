import React, { useRef, useEffect, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { VscTerminal, VscTrash, VscSplitHorizontal } from 'react-icons/vsc';
import { useUI } from '../../context/UIContext';
import '@xterm/xterm/css/xterm.css';

const TerminalPanel = () => {
  const { isTerminalOpen, toggleTerminal, workspaceRoot } = useUI();
  const [activeTab, setActiveTab] = useState('terminal');
  const [terminals, setTerminals] = useState([{ id: 1, name: 'powershell', icon: <VscTerminal /> }]);
  const [activeTerminalId, setActiveTerminalId] = useState(1);
  const terminalRef = useRef(null);
  const xtermInstance = useRef(null);
  const fitAddon = useRef(null);
  
  const [height, setHeight] = useState(300);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      const newHeight = window.innerHeight - e.clientY - 25; 
      setHeight(Math.max(100, Math.min(newHeight, window.innerHeight - 150)));
    };
    const handleMouseUp = () => setIsResizing(false);

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  useEffect(() => {
    if (!terminalRef.current || !window.electronAPI || !workspaceRoot || !isTerminalOpen) return;

    if (!xtermInstance.current) {
      const term = new Terminal({
        theme: {
          background: '#16151c',
          foreground: '#d4d4d4',
          cursor: '#ffffff',
          selectionBackground: '#5c5c5c',
        },
        fontFamily: 'Consolas, "Courier New", monospace',
        fontSize: 14,
        cursorBlink: true,
        allowProposedApi: true
      });

      const fit = new FitAddon();
      term.loadAddon(fit);
      
      term.open(terminalRef.current);
      
      setTimeout(() => {
        fit.fit();
        window.electronAPI.startTerminal(activeTerminalId, workspaceRoot, term.cols, term.rows);
      }, 50);

      term.onData((data) => {
        window.electronAPI.writeTerminal(activeTerminalId, data);
      });

      term.onResize(({ cols, rows }) => {
        window.electronAPI.resizeTerminal(activeTerminalId, cols, rows);
      });

      window.electronAPI.onTerminalData(activeTerminalId, (data) => {
        term.write(data);
      });

      xtermInstance.current = term;
      fitAddon.current = fit;

      const handleResize = () => fit.fit();
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        term.dispose();
        xtermInstance.current = null;
      };
    } else if (xtermInstance.current && terminalRef.current && terminalRef.current.childNodes.length === 0) {
      xtermInstance.current.open(terminalRef.current);
      if (fitAddon.current) fitAddon.current.fit();
    }
  }, [activeTerminalId, workspaceRoot, isTerminalOpen]);

  useEffect(() => {
    if (fitAddon.current && activeTab === 'terminal' && isTerminalOpen) {
      setTimeout(() => fitAddon.current.fit(), 50);
    }
  }, [height, activeTab, isTerminalOpen]);

  if (!isTerminalOpen) {
    return (
      <div 
        style={{ height: '5px', cursor: 'row-resize', position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10 }}
        onMouseDown={(e) => { 
          e.preventDefault(); 
          toggleTerminal();
          setIsResizing(true);
        }}
        title="Drag up to open terminal"
      />
    );
  }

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
    setTerminals([...terminals, { id: newId, name: 'powershell', icon: <VscTerminal /> }]);
    setActiveTerminalId(newId);
    
    if (xtermInstance.current) {
      xtermInstance.current.dispose();
      xtermInstance.current = null;
    }
  };

  const handleDeleteTerminal = (id) => {
    if (window.electronAPI) window.electronAPI.killTerminal(id);
    
    const updated = terminals.filter(t => t.id !== id);
    if (updated.length === 0) {
      toggleTerminal();
      setTerminals([{ id: id + 1, name: 'powershell', icon: <VscTerminal /> }]);
      setActiveTerminalId(id + 1);
      if (xtermInstance.current) {
        xtermInstance.current.dispose();
        xtermInstance.current = null;
      }
    } else {
      setTerminals(updated);
      if (activeTerminalId === id) {
        setActiveTerminalId(updated[0].id);
        if (xtermInstance.current) {
          xtermInstance.current.dispose();
          xtermInstance.current = null;
        }
      }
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
        <div style={{ display: 'flex', gap: '15px', paddingRight: '15px', color: 'var(--text-muted)' }}>
          <VscTerminal 
            style={{ cursor: 'pointer' }} 
            title="New Terminal" 
            onClick={handleAddTerminal}
            onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-main)'}
            onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          />
          <VscTrash 
            style={{ cursor: 'pointer' }} 
            title="Kill Terminal"
            onClick={() => handleDeleteTerminal(activeTerminalId)}
            onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-main)'}
            onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {activeTab === 'problems' && <div className="terminal-main-area">No problems have been detected in the workspace.</div>}
        {activeTab === 'output' && <div className="terminal-main-area">No output to show.</div>}
        {activeTab === 'debug' && <div className="terminal-main-area">Please start a debug session to evaluate expressions.</div>}
        {activeTab === 'ports' && <div className="terminal-main-area">No forwarded ports.</div>}
        {activeTab === 'comments' && <div className="terminal-main-area">No comments in this workspace.</div>}

        <div 
          className="terminal-split-view"
          style={{ display: activeTab === 'terminal' ? 'flex' : 'none', flex: 1, minHeight: 0, overflow: 'hidden' }}
        >
          {!workspaceRoot ? (
            <div className="terminal-main-area" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <div style={{ textAlign: 'center' }}>
                <VscTerminal style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                <h3>No Workspace Opened</h3>
                <p>Please open a folder to start a terminal session.</p>
              </div>
            </div>
          ) : !window.electronAPI ? (
            <div className="terminal-main-area" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <div style={{ textAlign: 'center' }}>
                <VscTerminal style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                <h3>Terminal Unavailable in Web</h3>
                <p>The integrated terminal requires native system access. Please use the Lumina IDE Electron desktop app.</p>
              </div>
            </div>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TerminalPanel;
