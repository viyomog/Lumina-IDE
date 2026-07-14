import React from 'react';
import { 
  VscFiles, 
  VscSearch, 
  VscSourceControl, 
  VscExtensions, 
  VscDatabase, 
  VscCloud, 
  VscRocket, 
  VscSettingsGear 
} from 'react-icons/vsc';
import { BsStars } from 'react-icons/bs';

const ActivityBar = () => {
  return (
    <div className="activity-bar">
      <div className="activity-icons">
        <div className="activity-item active">
          <VscFiles />
          <span>Explorer</span>
        </div>
        <div className="activity-item">
          <VscSearch />
          <span>Search</span>
        </div>
        <div className="activity-item">
          <VscSourceControl />
          <span>Source Control</span>
        </div>
        <div className="activity-item">
          <VscExtensions />
          <span>Extensions</span>
        </div>
        <div className="activity-item">
          <BsStars />
          <span>AI Agents</span>
        </div>
        <div className="activity-item">
          <VscDatabase />
          <span>Database</span>
        </div>
        <div className="activity-item">
          <VscCloud />
          <span>Cloud</span>
        </div>
        <div className="activity-item">
          <VscRocket />
          <span>Deploy</span>
        </div>
        <div className="activity-item">
          <VscSettingsGear />
          <span>Settings</span>
        </div>
      </div>
      
    </div>
  );
};

export default ActivityBar;
