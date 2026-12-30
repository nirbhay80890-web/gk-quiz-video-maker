import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  shell,
  type IpcMainInvokeEvent,
} from "electron";
import {spawn} from "node:child_process";
import {readFile, writeFile} from "node:fs/promises";
import path from "node:path";
import {makeCancelSignal} from "@remotion/renderer";
import {
  CANCEL_RENDER_CHANNEL,
  RENDER_CANCELLED_MESSAGE,
  RENDER_PROGRESS_CHANNEL,
  RENDER_VIDEO_CHANNEL,
  SAVE_SAMPLE_CSV_CHANNEL,
  SELECT_CSV_FILE_CHANNEL,
  SELECT_RENDER_OUTPUT_CHANNEL,
  type RenderRequest,
  type RenderResult,
  type RenderUpdate,
} from "./electron-api";
import {
  getIntegrationRenderOutputPath,
  runIntegrationRenderTest,
} from "./integration-render-test-mode";
import {renderVideo} from "./render-video";

function handleSquirrelEvent(): boolean {
  if (process.platform !== "win32") {
    return false;
  }

  const squirrelEvent = process.argv[1];
  if (!squirrelEvent || !squirrelEvent.startsWith("--squirrel-")) {
    return false;
  }

  // Normal launch right after installation
  if (squirrelEvent === "--squirrel-firstrun") {
    return false;
  }

  const appFolder = path.resolve(process.execPath, "..");
  const rootAtomFolder = path.resolve(appFolder, "..");
  const updateDotExe = path.resolve(path.join(rootAtomFolder, "Update.exe"));
  const exeName = path.basename(process.execPath);

  const spawnUpdate = (args: string[]) => {
    let exited = false;
    const finish = () => {
      if (exited) return;
      exited = true;
      app.quit();
    };
    const safetyTimer = setTimeout(finish, 8000);
    try {
      const child = spawn(updateDotExe, args, {
        detached: true,
        stdio: "ignore",
      });
      child.on("close", () => {
        clearTimeout(safetyTimer);
        finish();
      });
      child.on("error", () => {
        clearTimeout(safetyTimer);
        finish();
      });
    } catch {
      clearTimeout(safetyTimer);
      finish();
    }
  };

  switch (squirrelEvent) {
    case "--squirrel-install":
    case "--squirrel-updated":
      spawnUpdate([
        `--createShortcut=${exeName}`,
        "--shortcut-locations=Desktop,StartMenu",
      ]);
      return true;
    case "--squirrel-uninstall":
      spawnUpdate([`--removeShortcut=${exeName}`]);
      return true;
    case "--squirrel-obsolete":
      app.quit();
      return true;
    default:
      return false;
  }
}

const isHandlingSquirrelEvent = handleSquirrelEvent();

let mainWindow: BrowserWindow | null = null;
let activeRender: Promise<RenderResult> | null = null;
const integrationRenderOutputPath = getIntegrationRenderOutputPath();
let currentWindowProgressBarValue = -1;
let cancelActiveRender: (() => void) | null = null;
const INDETERMINATE_PROGRESS_BAR = 2;

if (!isHandlingSquirrelEvent && app.isPackaged) {
  process.chdir(app.getPath("userData"));
}

function sendRenderUpdate(update: RenderUpdate): void {
  mainWindow?.webContents.send(RENDER_PROGRESS_CHANNEL, update);

  if (update.type === "progress") {
    setWindowProgressBar(Math.max(0, Math.min(1, update.progress / 100 || 0)));
  }
}

function setWindowProgressBar(progress: number): void {
  currentWindowProgressBarValue = progress;
  mainWindow?.setProgressBar(currentWindowProgressBarValue);
}

function assertTrustedSender(event: IpcMainInvokeEvent): void {
  if (!mainWindow || event.sender.id !== mainWindow.webContents.id) {
    throw new Error("Blocked IPC call from an unknown renderer.");
  }
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    title: "GK Quiz Video Maker",
    width: 1240,
    height: 850,
    minWidth: 960,
    minHeight: 680,
    backgroundColor: "#020617",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js"),
    },
  });
  mainWindow.webContents.setWindowOpenHandler(() => {
    return {action: "deny"};
  });
  mainWindow.setProgressBar(currentWindowProgressBarValue);

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
}

ipcMain.handle(SELECT_CSV_FILE_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  const options = {
    title: "CSV / Text file चुनें",
    filters: [
      {name: "CSV / TSV Files", extensions: ["csv", "tsv", "txt"]},
      {name: "All Files", extensions: ["*"]},
    ],
    properties: ["openFile"] as ("openFile")[],
  };
  const result = mainWindow
    ? await dialog.showOpenDialog(mainWindow, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return {canceled: true, filePath: null, content: null};
  }

  const filePath = result.filePaths[0];
  try {
    const content = await readFile(filePath, "utf8");
    return {canceled: false, filePath, content};
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      canceled: false,
      filePath,
      content: null,
      error: `File पढ़ने में दिक्कत आई: ${message}`,
    };
  }
});

ipcMain.handle(
  SAVE_SAMPLE_CSV_CHANNEL,
  async (event: IpcMainInvokeEvent, content: string) => {
    assertTrustedSender(event);

    const defaultPath = path.join(app.getPath("downloads"), "gk-quiz-sample.csv");
    const options = {
      title: "Sample CSV कहाँ Save करें",
      defaultPath,
      filters: [{name: "CSV File", extensions: ["csv"]}],
    };
    const result = mainWindow
      ? await dialog.showSaveDialog(mainWindow, options)
      : await dialog.showSaveDialog(options);

    if (result.canceled || !result.filePath) {
      return {canceled: true, outputPath: null};
    }

    // Write with UTF-8 BOM so Excel opens Hindi characters cleanly!
    const bom = "\uFEFF";
    await writeFile(
      result.filePath,
      content.startsWith(bom) ? content : bom + content,
      "utf8",
    );
    return {canceled: false, outputPath: result.filePath};
  },
);

ipcMain.handle(SELECT_RENDER_OUTPUT_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  const defaultPath = path.join(
    app.getPath("downloads"),
    `gk-quiz-9x16-${Date.now()}.mp4`,
  );
  const options = {
    title: "Video कहाँ Save करें",
    defaultPath,
    filters: [
      {
        name: "MP4 video",
        extensions: ["mp4"],
      },
    ],
    properties: ["showOverwriteConfirmation"] as (
      | "showOverwriteConfirmation"
      | "showHiddenFiles"
      | "createDirectory"
      | "treatPackageAsDirectory"
      | "dontAddToRecent"
    )[],
  };
  const result = mainWindow
    ? await dialog.showSaveDialog(mainWindow, options)
    : await dialog.showSaveDialog(options);

  return {
    canceled: result.canceled,
    outputPath: result.filePath ?? null,
  };
});

ipcMain.handle(
  RENDER_VIDEO_CHANNEL,
  async (event: IpcMainInvokeEvent, input: RenderRequest) => {
    assertTrustedSender(event);

    if (activeRender) {
      throw new Error("एक video पहले से बन रही है।");
    }

    if (!path.isAbsolute(input.outputPath)) {
      throw new Error("Output path must be absolute.");
    }

    setWindowProgressBar(INDETERMINATE_PROGRESS_BAR);
    const {cancel, cancelSignal} = makeCancelSignal();
    cancelActiveRender = cancel;
    activeRender = renderVideo({
      isPackaged: app.isPackaged,
      outputPath: input.outputPath,
      projectRoot: app.getAppPath(),
      introText: input.introText ?? "",
      outroText: input.outroText ?? "",
      questions: input.questions,
      readOptions: input.readOptions ?? true,
      speechRate: input.speechRate ?? "+15%",
      onUpdate: sendRenderUpdate,
      cancelSignal,
    });

    try {
      const result = await activeRender;
      if (result.cancelled) {
        sendRenderUpdate({
          type: "status",
          message: RENDER_CANCELLED_MESSAGE,
        });
        return result;
      }

      shell.showItemInFolder(result.outputPath);
      const lufsInfo =
        typeof result.finalLufs === "number"
          ? ` (आवाज़: ${result.finalLufs.toFixed(1)} LUFS)`
          : "";
      sendRenderUpdate({
        type: "status",
        message: `पूरा हुआ! Video save हुई${lufsInfo}: ${result.outputPath}`,
      });
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "वीडियो बनाने में दिक्कत आई।";
      sendRenderUpdate({
        type: "status",
        message: `Error: ${message}`,
      });
      throw error;
    } finally {
      setWindowProgressBar(-1);
      cancelActiveRender = null;
      activeRender = null;
    }
  },
);

ipcMain.handle(CANCEL_RENDER_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  if (!activeRender || !cancelActiveRender) {
    return {didCancel: false};
  }

  cancelActiveRender();
  return {didCancel: true};
});

app.on("ready", () => {
  if (isHandlingSquirrelEvent) {
    return;
  }

  if (integrationRenderOutputPath) {
    void runIntegrationRenderTest(integrationRenderOutputPath);
    return;
  }

  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (isHandlingSquirrelEvent || integrationRenderOutputPath) {
    return;
  }

  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
