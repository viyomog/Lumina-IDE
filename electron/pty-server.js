const pty = require('@homebridge/node-pty-prebuilt-multiarch');
const os = require('os');

const terminals = {};

// Handle incoming JSON messages from the parent Electron process
process.stdin.on('data', (data) => {
  try {
    const messages = data.toString().split('\n').filter(line => line.trim() !== '');
    for (const msg of messages) {
      const payload = JSON.parse(msg);
      
      if (payload.action === 'create') {
        const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';
        
        const ptyProcess = pty.spawn(shell, [], {
          name: 'xterm-color',
          cols: payload.cols || 80,
          rows: payload.rows || 30,
          cwd: payload.cwd || process.env.USERPROFILE,
          env: process.env
        });

        terminals[payload.id] = ptyProcess;

        ptyProcess.onData((data) => {
          process.stdout.write(JSON.stringify({
            id: payload.id,
            action: 'data',
            data: data
          }) + '\n');
        });

        ptyProcess.onExit(({ exitCode }) => {
          process.stdout.write(JSON.stringify({
            id: payload.id,
            action: 'exit',
            exitCode
          }) + '\n');
          delete terminals[payload.id];
        });

      } else if (payload.action === 'write') {
        const ptyProcess = terminals[payload.id];
        if (ptyProcess) {
          ptyProcess.write(payload.data);
        }
      } else if (payload.action === 'resize') {
        const ptyProcess = terminals[payload.id];
        if (ptyProcess && payload.cols && payload.rows) {
          try {
            ptyProcess.resize(payload.cols, payload.rows);
          } catch (e) {
            // Ignore resize errors
          }
        }
      } else if (payload.action === 'kill') {
        const ptyProcess = terminals[payload.id];
        if (ptyProcess) {
          ptyProcess.kill();
          delete terminals[payload.id];
        }
      }
    }
  } catch (error) {
    process.stdout.write(JSON.stringify({
      error: error.message
    }) + '\n');
  }
});
