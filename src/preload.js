const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("adiBrowser", {
  openPrivateWindow: () => ipcRenderer.send("open-private-window"),
});
