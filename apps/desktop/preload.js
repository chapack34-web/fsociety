const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("fsocietyDesktop", {
  version: "0.1.0",
  mode: "educational-defense"
});
