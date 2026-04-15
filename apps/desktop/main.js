const { app, BrowserWindow } = require("electron");
const path = require("path");

const startUrl = process.env.FSOCIETY_URL || "http://localhost:3000";

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: "Fsociety",
    backgroundColor: "#070a11",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.loadURL(startUrl).catch(() => {
    win.loadFile(path.join(__dirname, "offline.html"));
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
