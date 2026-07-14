import React from 'react';
import { VscChevronRight, VscChevronDown, VscHistory, VscAdd, VscEllipsis, VscBug, VscBook, VscWand } from 'react-icons/vsc';
import { BsStars } from 'react-icons/bs';
import { BiCodeBlock, BiTestTube } from 'react-icons/bi';
import { FiMinimize2 } from 'react-icons/fi';

const AIAssistant = () => {
  return (
    <div className="assistant-sidebar">
      <div className="assistant-header">
        <span className="assistant-title">AI ASSISTANT</span>
        <div style={{ display: 'flex', gap: '10px', color: 'var(--text-muted)' }}>
          <VscAdd style={{ cursor: 'pointer' }} />
          <VscChevronDown style={{ cursor: 'pointer' }} />
          <div style={{ padding: '4px', background: 'rgba(121,82,255,0.2)', borderRadius: '4px', color: 'var(--accent-purple)' }}>
            <BsStars size={12} />
          </div>
        </div>
      </div>
      
      <div className="assistant-body">
        <div className="greeting">
          Hello, <span>Viyom!</span> 👋
        </div>
        <div className="sub-greeting">
          How can I help you today?
        </div>

        <div className="action-grid">
          <div className="action-card">
            <BiCodeBlock className="action-icon purple" />
            <div className="action-title">Explain Code</div>
            <div className="action-desc">Understand complex code instantly</div>
          </div>
          <div className="action-card">
            <BsStars className="action-icon blue" />
            <div className="action-title">Generate</div>
            <div className="action-desc">Generate code, tests, or documentation</div>
          </div>
          <div className="action-card">
            <VscBug className="action-icon green" />
            <div className="action-title">Fix Bugs</div>
            <div className="action-desc">Find and fix issues in your code</div>
          </div>
          <div className="action-card">
            <VscWand className="action-icon orange" />
            <div className="action-title">Refactor</div>
            <div className="action-desc">Improve code structure & quality</div>
          </div>
          <div className="action-card">
            <BiTestTube className="action-icon red" />
            <div className="action-title">Test</div>
            <div className="action-desc">Generate unit tests and test cases</div>
          </div>
          <div className="action-card">
            <VscBook className="action-icon blue" />
            <div className="action-title">Docs</div>
            <div className="action-desc">Generate docs for your code</div>
          </div>
        </div>

        <div className="agent-mode-btn">
          <div className="agent-mode-left">
            <BsStars className="agent-mode-icon" />
            <div>
              <div style={{ color: 'var(--text-highlight)', fontWeight: 600, fontSize: '12px', marginBottom: '4px' }}>AI Agent Mode</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Let AI work on your entire project</div>
            </div>
          </div>
          <VscChevronRight color="var(--text-muted)" />
        </div>

        <div className="recent-sessions-header">
          <span>RECENT SESSIONS</span>
          <span style={{ color: 'var(--accent-purple)', textTransform: 'none', cursor: 'pointer' }}>View all</span>
        </div>
        
        <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic', padding: '10px 0' }}>
          No recent sessions. Start a new chat!
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
