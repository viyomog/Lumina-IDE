import React from 'react';
import { Editor } from '@monaco-editor/react';
import { useUI } from '../../context/UIContext';
import TerminalPanel from '../terminal/TerminalPanel';
import { VscClose } from 'react-icons/vsc';

const EditorArea = () => {
  const { 
    openFiles, 
    activeFile, 
    setActiveFile,
    fileContents, 
    updateFileContent, 
    closeFile,
    setEditorRef,
    autoSave
  } = useUI();

  const autoSaveTimeout = React.useRef(null);

  const handleEditorChange = (value) => {
    updateFileContent(activeFile, value);
    
    if (autoSave && window.electronAPI) {
      if (autoSaveTimeout.current) clearTimeout(autoSaveTimeout.current);
      autoSaveTimeout.current = setTimeout(() => {
        window.electronAPI.writeFile(activeFile, value);
      }, 1000);
    }
  };

  const getLanguage = (filename) => {
    if (!filename) return 'javascript';
    const ext = filename.split('.').pop().toLowerCase();
    const map = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      json: 'json',
      css: 'css',
      html: 'html',
      py: 'python',
      md: 'markdown',
      java: 'java',
      c: 'c',
      cpp: 'cpp',
      cs: 'csharp',
      go: 'go',
      rs: 'rust',
      gradle: 'groovy',
      properties: 'properties',
      xml: 'xml',
      sh: 'shell',
      yaml: 'yaml',
      yml: 'yaml'
    };
    return map[ext] || 'plaintext';
  };

  const handleEditorWillMount = (monaco) => {
    monaco.editor.defineTheme('lumina-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { background: '16151c' },
        { token: 'keyword', foreground: 'c678dd' },
        { token: 'string', foreground: '98c379' },
        { token: 'number', foreground: 'd19a66' },
        { token: 'type', foreground: 'e5c07b' },
        { token: 'type.identifier', foreground: 'e5c07b' },
        { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
        { token: 'identifier', foreground: 'e06c75' },
        { token: 'function', foreground: '61afef' },
        { token: 'delimiter', foreground: 'abb2bf' },
        { token: 'operator', foreground: '56b6c2' }
      ],
      colors: {
        'editor.background': '#16151c',
        'editor.lineHighlightBackground': '#1e1c26',
        'editorCursor.foreground': '#528bff',
        'editor.selectionBackground': '#3e4451',
        'editorIndentGuide.background': '#3b4048',
        'editorIndentGuide.activeBackground': '#c8c8c859'
      }
    });
  };

  return (
    <div className="center-area" style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1, backgroundColor: 'var(--bg-editor)', minHeight: 0, position: 'relative' }}>
      
      {openFiles.length > 0 ? (
        <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          
          {/* Editor Tabs Bar */}
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-app)', overflowX: 'auto', borderBottom: '1px solid var(--border-color)' }}>
            {openFiles.map(filePath => {
              const fileName = filePath.split('\\').pop().split('/').pop();
              const isActive = filePath === activeFile;
              
              return (
                <div 
                  key={filePath}
                  onClick={() => setActiveFile(filePath)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 10px 8px 15px',
                    backgroundColor: isActive ? 'var(--bg-editor)' : 'transparent',
                    color: isActive ? 'var(--text-highlight)' : 'var(--text-muted)',
                    borderTop: isActive ? '1px solid var(--accent-purple)' : '1px solid transparent',
                    borderRight: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    fontSize: '13px',
                    minWidth: 'fit-content'
                  }}
                >
                  <span style={{ marginRight: '8px' }}>{fileName}</span>
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      closeFile(filePath);
                    }}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      width: '18px', 
                      height: '18px', 
                      borderRadius: '4px',
                      color: isActive ? '#cccccc' : 'transparent',
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <VscClose size={14} />
                  </div>
                </div>
              );
            })}
          </div>

          <Editor
            height="100%"
            theme="lumina-dark"
            path={activeFile}
            defaultLanguage={getLanguage(activeFile)}
            value={fileContents[activeFile] || ''}
            onChange={handleEditorChange}
            beforeMount={handleEditorWillMount}
            onMount={(editor) => setEditorRef(editor)}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              wordWrap: 'on',
              automaticLayout: true,
              scrollbar: {
                vertical: 'auto',
                horizontal: 'auto',
                verticalScrollbarSize: 10,
                horizontalScrollbarSize: 10,
                verticalSliderSize: 6,
                horizontalSliderSize: 6,
                useShadows: false
              }
            }}
          />
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.2, userSelect: 'none' }}>
          <img src="/logo.png" alt="Lumina IDE" style={{ width: '150px', height: '150px', filter: 'grayscale(100%)' }} />
          <h2 style={{ marginTop: '20px', letterSpacing: '2px', fontWeight: 600 }}>LUMINA IDE</h2>
        </div>
      )}
      
      <TerminalPanel />
    </div>
  );
};

export default EditorArea;
