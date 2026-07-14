import React from 'react';
import { VscSourceControl, VscError, VscWarning, VscSync, VscCheckAll } from 'react-icons/vsc';
import { BsDot } from 'react-icons/bs';
import { BiBroadcast } from 'react-icons/bi';

const StatusBar = () => {
  return (
    <div className="status-bar">
      <div className="status-left">
        <div className="status-item">
          <VscSourceControl />
          <span>main <VscSync size={12} style={{ marginLeft: 2 }} /></span>
        </div>
        <div className="status-item">
          <VscError /> 0
          <VscWarning style={{ marginLeft: 6 }} /> 0
        </div>
        <div className="status-item">
          <BiBroadcast />
          <span>Live Share</span>
        </div>
        <div className="status-item">
          <BsDot size={20} color="#4ade80" />
          <span>AI: Active</span>
        </div>
      </div>
      
      <div className="status-right">
        {/* Empty when no file is open, or we can just show prettier status */}
        <div className="status-item">
          <VscCheckAll color="#4ade80" />
          Prettier
        </div>
      </div>
    </div>
  );
};

export default StatusBar;
