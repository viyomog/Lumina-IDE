import React from 'react';
import './index.css';

function App() {
  return (
    <div className="ide-container">
      <div className="ide-body">
        <div className="activity-bar">
          <div className="activity-icon active"></div>
          <div className="activity-icon"></div>
          <div className="activity-icon"></div>
        </div>
        
        <div className="sidebar">
          <div className="sidebar-header">Explorer</div>
          <div className="sidebar-content">
            <div className="file-item active">App.js</div>
            <div className="file-item">index.css</div>
            <div className="file-item">main.cjs</div>
          </div>
        </div>

        <div className="main-editor-area">
          <div className="editor-tabs">
            <div className="editor-tab">App.js</div>
          </div>
          <div className="editor-content">
            {`import React from 'react';\n\nfunction App() {\n  return (\n    <div>Hello Lumina IDE!</div>\n  );\n}\n\nexport default App;`}
          </div>
        </div>
      </div>
      
      <div className="status-bar">
        <div className="status-left">Lumina IDE - Ready</div>
        <div className="status-right">UTF-8</div>
      </div>
    </div>
  );
}

export default App;
