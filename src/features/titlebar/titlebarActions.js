import { useUI } from '../../context/UIContext';

export const useTitlebarActions = () => {
  const { 
    toggleTerminal, 
    toggleSidebar, 
    toggleRightSidebar,
    setActivity,
    workspaceRoot,
    setWorkspaceRoot,
    openFile,
    activeFile,
    fileContents,
    updateFileContent,
    editorRef,
    autoSave,
    setAutoSave
  } = useUI();

  const handleMenuAction = (actionId) => {
    switch (actionId) {
      // --- VIEW MENU ---
      case 'view_terminal':
      case 'terminal_new':
        toggleTerminal();
        break;
      
      case 'view_explorer':
        setActivity('explorer');
        break;
      case 'view_search':
        setActivity('search');
        break;
      case 'view_scm':
        setActivity('source-control');
        break;

      case 'layout_left':
        toggleSidebar();
        break;
      case 'layout_bottom':
        toggleTerminal();
        break;
      case 'layout_right':
        toggleRightSidebar();
        break;
      
      case 'view_run':
        setActivity('run');
        break;
      
      case 'view_extensions':
        setActivity('extensions');
        break;

      // --- FILE MENU ---
      case 'file_new_window':
        if (window.electronAPI) window.electronAPI.newWindow();
        break;
      
      case 'file_open':
        if (window.electronAPI) {
          window.electronAPI.openFile().then(files => {
            if (files && files.length > 0) {
              openFile(files[0]);
            }
          });
        }
        break;

      case 'file_open_folder':
        if (window.electronAPI) {
          window.electronAPI.openFolder(workspaceRoot).then(folder => {
            if (folder) {
              setWorkspaceRoot(folder);
              setActivity('explorer');
            }
          });
        }
        break;

      case 'file_close_window':
      case 'file_close_editor': // For now, close window
        if (window.electronAPI) window.electronAPI.closeWindow();
        break;

      case 'file_exit':
        if (window.electronAPI) window.electronAPI.exitApp();
        break;

      case 'file_new':
        console.log("Not yet implemented: New File (Requires File System IPC)");
        break;
      case 'file_save':
        if (activeFile && window.electronAPI) {
          window.electronAPI.writeFile(activeFile, fileContents[activeFile]).then(success => {
            if (success) console.log("File saved successfully!");
          });
        }
        break;
      
      case 'file_auto_save':
        setAutoSave(!autoSave);
        break;

      // --- EDIT MENU ---
      case 'edit_undo':
        if (editorRef) editorRef.trigger('keyboard', 'undo');
        break;
      case 'edit_redo':
        if (editorRef) editorRef.trigger('keyboard', 'redo');
        break;
      case 'edit_cut':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.clipboardCutAction');
        break;
      case 'edit_copy':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.clipboardCopyAction');
        break;
      case 'edit_paste':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.clipboardPasteAction');
        break;
      case 'edit_find':
        if (editorRef) editorRef.trigger('keyboard', 'actions.find');
        break;
      case 'edit_replace':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.startFindReplaceAction');
        break;
      case 'edit_toggle_line_comment':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.commentLine');
        break;
      case 'edit_toggle_block_comment':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.blockComment');
        break;

      // --- SELECTION MENU ---
      case 'sel_all':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.selectAll');
        break;
      case 'sel_expand':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.smartSelect.expand');
        break;
      case 'sel_shrink':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.smartSelect.shrink');
        break;
      case 'sel_copy_up':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.copyLinesUpAction');
        break;
      case 'sel_copy_down':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.copyLinesDownAction');
        break;
      case 'sel_move_up':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.moveLinesUpAction');
        break;
      case 'sel_move_down':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.moveLinesDownAction');
        break;
      case 'sel_cursor_above':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.insertCursorAbove');
        break;
      case 'sel_cursor_below':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.insertCursorBelow');
        break;
      case 'sel_cursor_line_ends':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.insertCursorAtEndOfEachLineSelected');
        break;
      case 'sel_next_occ':
        if (editorRef) editorRef.trigger('keyboard', 'editor.action.addSelectionToNextFindMatch');
        break;

      case 'run_start_debugging':
        console.log("Not yet implemented: Debugger attached");
        break;

      default:
        console.log(`Action ${actionId} clicked but no handler is defined yet.`);
        break;
    }
  };

  return { handleMenuAction };
};
