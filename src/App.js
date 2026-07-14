import React from 'react';
import Titlebar from './features/titlebar/Titlebar.js';
import ActivityBar from './features/sidebar/ActivityBar.js';
import Sidebar from './features/sidebar/Sidebar.js';
import EditorArea from './features/editor/EditorArea.js';
import AIAssistant from './features/ai/AIAssistant.js';
import StatusBar from './features/status/StatusBar.js';
import { UIProvider } from './context/UIContext.js';

function App() {
  return (
    <UIProvider>
      <div className="app-container">
        <Titlebar />
        <div className="main-body">
          <ActivityBar />
          <Sidebar />
          <EditorArea />
          <AIAssistant />
        </div>
        <StatusBar />
      </div>
    </UIProvider>
  );
}

export default App;
