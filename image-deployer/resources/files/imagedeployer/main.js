const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron')
const path = require('path')

const debug = false

function createWindow () {
    const win = new BrowserWindow({
        frame: debug,
        fullscreen: !debug,
        webPreferences: {
            devTools: debug,
            nodeIntegration: true,
            contextIsolation: false
        }
    })

    globalShortcut.register('F11', () => {})

    win.loadFile(path.join(__dirname, 'main.html'))

    if (debug) {
      win.openDevTools()
    }
}

ipcMain.on('quit-app', () => {
    app.quit()
})

app.whenReady().then(createWindow)