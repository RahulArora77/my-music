import { app, BrowserWindow, ipcMain, dialog } from "electron/main"
import path from "node:path"
import fs from "fs/promises"
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    icon: path.join(__dirname, 'build/ChatGPT Image May 12, 2026, 04_52_21 PM.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })
  win.removeMenu()
  win.loadFile('index.html')
}

app.whenReady().then(() => {
  ipcMain.handle('open-file', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory']
    })

    return result.filePaths
  })

  ipcMain.handle("read-dir", async (event, path) => {
    const maindata=[]
    let data =await fs.readdir(path,{recursive:true,withFileTypes:true})
    let newdata=data.filter((e)=> e.isFile() && e.name.endsWith(".mp3"))
    newdata.forEach((elem)=>{
      maindata.push(`${elem.parentPath}\\${elem.name}`)
    })
    return maindata
  })
  createWindow()


  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})