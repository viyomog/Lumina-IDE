import React, { useState } from 'react';
import { VscChevronRight, VscChevronDown, VscFile, VscFolder, VscFolderOpened } from 'react-icons/vsc';
import { FaJs, FaCss3, FaHtml5, FaPython, FaMarkdown } from 'react-icons/fa';
import { useUI } from '../../context/UIContext';

const getIconForFile = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
      return <FaJs color="#f1e05a" size={14} />;
    case 'css':
      return <FaCss3 color="#563d7c" size={14} />;
    case 'html':
      return <FaHtml5 color="#e34c26" size={14} />;
    case 'json':
      return <VscFile color="#cb3837" size={14} />;
    case 'py':
      return <FaPython color="#3572A5" size={14} />;
    case 'md':
      return <FaMarkdown color="#083fa1" size={14} />;
    default:
      return <VscFile color="#cccccc" size={14} />;
  }
};

const FileTreeItem = ({ item, level = 0 }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [children, setChildren] = useState([]);
  const { openFile, activeFile } = useUI();

  const toggleOpen = async () => {
    if (item.isDirectory) {
      if (!isOpen && window.electronAPI) {
        const items = await window.electronAPI.readDir(item.path);
        // Sort: directories first, then files
        items.sort((a, b) => {
          if (a.isDirectory === b.isDirectory) return a.name.localeCompare(b.name);
          return a.isDirectory ? -1 : 1;
        });
        setChildren(items);
      }
      setIsOpen(!isOpen);
    } else {
      openFile(item.path);
    }
  };

  const isSelected = activeFile === item.path;

  return (
    <div>
      <div 
        className={`file-item ${isSelected ? 'active' : ''}`}
        onClick={toggleOpen}
        style={{ paddingLeft: `${level * 12 + 10}px` }}
      >
        <span style={{ display: 'inline-flex', width: '16px', marginRight: '4px', opacity: 0.8 }}>
          {item.isDirectory ? (
            isOpen ? <VscChevronDown size={14} /> : <VscChevronRight size={14} />
          ) : null}
        </span>
        <span style={{ display: 'inline-flex', marginRight: '6px' }}>
          {item.isDirectory ? (
            isOpen ? <VscFolderOpened color="#dcb67a" size={14} /> : <VscFolder color="#dcb67a" size={14} />
          ) : (
            getIconForFile(item.name)
          )}
        </span>
        <span style={{ fontSize: '13px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          {item.name}
        </span>
      </div>
      {isOpen && item.isDirectory && (
        <div className="file-tree-children">
          {children.map((child, idx) => (
            <FileTreeItem key={idx} item={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export const FileTree = ({ items }) => {
  return (
    <div className="file-tree" style={{ padding: '0 0 10px 0' }}>
      {items.map((item, idx) => (
        <FileTreeItem key={idx} item={item} level={0} />
      ))}
    </div>
  );
};
