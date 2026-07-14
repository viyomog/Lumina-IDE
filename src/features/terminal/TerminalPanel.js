import React, { useState } from 'react';
import { VscTrash, VscSplitHorizontal, VscChevronUp, VscClose, VscAdd, VscChevronDown } from 'react-icons/vsc';
import { BiCodeAlt } from 'react-icons/bi';
import { useUI } from '../../context/UIContext';

const TerminalPanel = () => {
  const { isTerminalOpen, workspaceRoot } = useUI();

  if (!isTerminalOpen) return null;

  return (
    <div className="terminal-panel">
      <div className="panel-tabs">
        <div className="panel-tab active">TERMINAL</div>
        <div className="panel-tab">PROBLEMS</div>
        <div className="panel-tab">OUTPUT</div>
        <div className="panel-tab">DEBUG CONSOLE</div>
        <div className="panel-tab">PORTS</div>
        <div className="panel-tab">COMMENTS</div>
        
        <div style={{ flex: 1 }}></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)' }}>
          <span style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}><BiCodeAlt /> node <VscChevronUp /></span>
          <VscAdd style={{ cursor: 'pointer' }} />
          <VscSplitHorizontal style={{ cursor: 'pointer' }} />
          <VscTrash style={{ cursor: 'pointer' }} />
          <VscClose style={{ cursor: 'pointer' }} />
        </div>
      </div>
      
      <div className="terminal-content" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div><span className="term-path">{workspaceRoot ? workspaceRoot : 'Lumina IDE Integrated Terminal'}</span></div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
          <span style={{ color: '#c678dd' }}>{workspaceRoot ? `${workspaceRoot.split('\\').pop().split('/').pop()} $` : '$'}</span>
          <div style={{ flex: 1, backgroundColor: 'transparent', display: 'flex', alignItems: 'center' }}>
            <span style={{ width: '8px', height: '14px', backgroundColor: '#ccc', animation: 'blink 1s step-end infinite' }}></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TerminalPanel;
