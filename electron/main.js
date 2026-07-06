const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const waitOn = require("wait-on");

let mainWindow;
let nextProcess;

const isDev = !app.isPackaged;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  await mainWindow.webContents.session.clearCache();

  mainWindow.loadURL("http://localhost:3000/login");

  mainWindow.webContents.openDevTools();
}

async function startNextServer() {
  const serverDir = path.join(process.resourcesPath, ".next", "standalone");
  const serverFile = path.join(serverDir, "server.js");

  // console.log("CHECK SERVER:", serverFile);

  if (!fs.existsSync(serverFile)) {
    throw new Error("server.js NOT FOUND");
  }

  nextProcess = spawn("node", [serverFile], {
    cwd: serverDir, // ✅ THIS IS THE CORRECT ONE
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: "3000",
      HOSTNAME: "127.0.0.1",
      ELECTRON: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  nextProcess.stdout.on("data", (d) => console.log("[NEXT]", d.toString()));
  nextProcess.stderr.on("data", (d) =>
    console.error("[NEXT ERROR]", d.toString()),
  );
  nextProcess.on("error", (e) => console.error("[SPAWN ERROR]", e));
  nextProcess.on("exit", (c) => console.error("[NEXT EXIT]", c));
}

async function startApp() {
  try {
    await startNextServer();

    await waitOn({
      resources: ["http://localhost:3000/login"],
      timeout: 30000,
    });

    await createWindow();
  } catch (err) {
    console.error("FAILED TO START APP:", err);
    app.quit();
  }
}

app.whenReady().then(startApp);

app.on("window-all-closed", () => {
  if (nextProcess) nextProcess.kill();
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  if (nextProcess) nextProcess.kill();
});
