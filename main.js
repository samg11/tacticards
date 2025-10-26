const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

console.log(app.getPath('userData'))

// Get the flashcards directory path
function getFlashcardsDir() {
  const userDataPath = app.getPath('userData');
  const flashcardsDir = path.join(userDataPath, 'flashcard_sets');
  
  // Create directory if it doesn't exist
  if (!fsSync.existsSync(flashcardsDir)) {
    fsSync.mkdirSync(flashcardsDir, { recursive: true });
  }
  
  return flashcardsDir;
}

// IPC Handlers
ipcMain.handle('load-sets', async () => {
  try {
    const flashcardsDir = getFlashcardsDir();
    const files = await fs.readdir(flashcardsDir);
    const txtFiles = files.filter(file => file.endsWith('.txt'));
    
    const sets = [];
    for (const file of txtFiles) {
      const filePath = path.join(flashcardsDir, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      
      if (lines.length > 0) {
        const title = lines[0].replace('TITLE:', '').trim();
        const cards = [];
        
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line.includes('::')) {
            const [term, definition] = line.split('::').map(s => s.trim());
            if (term && definition) {
              cards.push({ term, definition });
            }
          }
        }
        
        if (cards.length > 0) {
          sets.push({
            filename: file,
            title,
            cardCount: cards.length,
            cards
          });
        }
      }
    }
    
    return sets;
  } catch (error) {
    console.error('Error loading sets:', error);
    return [];
  }
});

ipcMain.handle('save-set', async (event, { title, cards, filename }) => {
  try {
    const flashcardsDir = getFlashcardsDir();
    
    // Generate filename if not provided
    if (!filename) {
      filename = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.txt';
    }
    
    const filePath = path.join(flashcardsDir, filename);
    
    // Format content
    let content = `TITLE:${title}\n`;
    for (const card of cards) {
      content += `${card.term}::${card.definition}\n`;
    }
    
    await fs.writeFile(filePath, content, 'utf-8');
    
    return { success: true, filename };
  } catch (error) {
    console.error('Error saving set:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-set', async (event, filename) => {
  try {
    const flashcardsDir = getFlashcardsDir();
    const filePath = path.join(flashcardsDir, filename);
    await fs.unlink(filePath);
    return { success: true };
  } catch (error) {
    console.error('Error deleting set:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-flashcards-dir', () => {
  return getFlashcardsDir();
});
