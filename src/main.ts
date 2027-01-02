import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  shell,
  type IpcMainInvokeEvent,
} from "electron";
import {spawn} from "node:child_process";
import {existsSync} from "node:fs";
import {readFile, stat, writeFile} from "node:fs/promises";
import path from "node:path";
import {makeCancelSignal} from "@remotion/renderer";
import type {AspectRatio} from "../remotion/types";
import {
  CANCEL_RENDER_CHANNEL,
  OPEN_PATH_CHANNEL,
  RENDER_CANCELLED_MESSAGE,
  RENDER_PROGRESS_CHANNEL,
  RENDER_THUMBNAIL_CHANNEL,
  RENDER_VIDEO_CHANNEL,
  SAVE_SAMPLE_CSV_CHANNEL,
  SELECT_CSV_FILE_CHANNEL,
  SELECT_LOGO_FILE_CHANNEL,
  SELECT_MUSIC_FILE_CHANNEL,
  SELECT_OUTPUT_FOLDER_CHANNEL,
  SELECT_RENDER_OUTPUT_CHANNEL,
  SELECT_THUMBNAIL_IMAGE_CHANNEL,
  SELECT_THUMBNAIL_OUTPUT_CHANNEL,
  type RenderRequest,
  type RenderResult,
  type RenderUpdate,
  type ThumbnailRequest,
} from "./electron-api";
import {
  getIntegrationRenderOutputPath,
  runIntegrationRenderTest,
} from "./integration-render-test-mode";
import {renderThumbnail, renderVideo} from "./render-video";

function ensureUniqueOutputPath(filePath: string): string {
  if (!existsSync(filePath)) return filePath;
  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const base = path.basename(filePath, ext);
  let counter = 2;
  let candidate = path.join(dir, `${base}-${counter}${ext}`);
  while (existsSync(candidate)) {
    counter += 1;
    candidate = path.join(dir, `${base}-${counter}${ext}`);
  }
  return candidate;
}

function handleSquirrelEvent(): boolean {
  if (process.platform !== "win32") {
    return false;
  }

  const squirrelEvent = process.argv[1];
  if (!squirrelEvent || !squirrelEvent.startsWith("--squirrel-")) {
    return false;
  }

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

function getImageMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".svg") return "image/svg+xml";
  return "image/png";
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    title: "GK Quiz Video Maker",
    width: 1280,
    height: 860,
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
  mainWindow.webContents.setWindowOpenHandler(({url}) => {
    if (
      url.startsWith("https://creativecommons.org/") ||
      url.startsWith("https://github.com/nirbhay80890-web/")
    ) {
      void shell.openExternal(url);
    }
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

ipcMain.handle(SELECT_LOGO_FILE_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  const options = {
    title: "Logo image चुनें",
    filters: [{name: "Images", extensions: ["png", "jpg", "jpeg", "webp", "svg"]}],
    properties: ["openFile"] as ("openFile")[],
  };
  const result = mainWindow
    ? await dialog.showOpenDialog(mainWindow, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return {canceled: true, filePath: null, dataUrl: null};
  }

  const filePath = result.filePaths[0];
  try {
    const buf = await readFile(filePath);
    if (buf.byteLength > 3 * 1024 * 1024) {
      return {
        canceled: false,
        filePath,
        dataUrl: null,
        error: "Logo image 3 MB से छोटी होनी चाहिए।",
      };
    }
    const mime = getImageMimeType(filePath);
    const dataUrl = `data:${mime};base64,${buf.toString("base64")}`;
    return {canceled: false, filePath, dataUrl};
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      canceled: false,
      filePath,
      dataUrl: null,
      error: `Logo पढ़ने में दिक्कत आई: ${message}`,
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

    const bom = "\uFEFF";
    await writeFile(
      result.filePath,
      content.startsWith(bom) ? content : bom + content,
      "utf8",
    );
    return {canceled: false, outputPath: result.filePath};
  },
);

ipcMain.handle(SELECT_THUMBNAIL_IMAGE_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  const options = {
    title: "Thumbnail Topic Image चुनें (PNG/JPG/WebP)",
    filters: [{name: "Images", extensions: ["png", "jpg", "jpeg", "webp"]}],
    properties: ["openFile"] as ("openFile")[],
  };
  const result = mainWindow
    ? await dialog.showOpenDialog(mainWindow, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return {canceled: true, filePath: null, dataUrl: null};
  }

  const filePath = result.filePaths[0];
  try {
    const buf = await readFile(filePath);
    if (buf.byteLength > 8 * 1024 * 1024) {
      return {
        canceled: false,
        filePath,
        dataUrl: null,
        error: "Topic image 8 MB से छोटी होनी चाहिए।",
      };
    }
    const mime = getImageMimeType(filePath);
    const dataUrl = `data:${mime};base64,${buf.toString("base64")}`;
    return {canceled: false, filePath, dataUrl};
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      canceled: false,
      filePath,
      dataUrl: null,
      error: `Image पढ़ने में दिक्कत आई: ${message}`,
    };
  }
});

ipcMain.handle(
  SELECT_RENDER_OUTPUT_CHANNEL,
  async (event: IpcMainInvokeEvent, aspectRatio?: AspectRatio) => {
    assertTrustedSender(event);

    const ratioTag = aspectRatio === "16:9" ? "16x9" : "9x16";
    const defaultPath = path.join(
      app.getPath("downloads"),
      `gk-quiz-${ratioTag}-${Date.now()}.mp4`,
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
  },
);

ipcMain.handle(SELECT_MUSIC_FILE_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  const options = {
    title: "अपनी Background Music file चुनें",
    filters: [
      {name: "Audio Files", extensions: ["mp3", "wav", "m4a", "ogg", "flac"]},
    ],
    properties: ["openFile"] as ("openFile")[],
  };
  const result = mainWindow
    ? await dialog.showOpenDialog(mainWindow, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return {canceled: true, filePath: null, fileName: null};
  }

  const filePath = result.filePaths[0];
  try {
    const info = await stat(filePath);
    if (info.size > 50 * 1024 * 1024) {
      return {
        canceled: false,
        filePath: null,
        fileName: null,
        error: "Music file 50 MB से छोटी होनी चाहिए।",
      };
    }
    return {
      canceled: false,
      filePath,
      fileName: path.basename(filePath),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      canceled: false,
      filePath: null,
      fileName: null,
      error: `Music file पढ़ने में दिक्कत आई: ${message}`,
    };
  }
});

ipcMain.handle(SELECT_OUTPUT_FOLDER_CHANNEL, async (event: IpcMainInvokeEvent) => {
  assertTrustedSender(event);

  const options = {
    title: "सारी Videos कहाँ Save करें (Folder चुनें)",
    defaultPath: app.getPath("downloads"),
    properties: ["openDirectory", "createDirectory"] as ("openDirectory" | "createDirectory")[],
  };
  const result = mainWindow
    ? await dialog.showOpenDialog(mainWindow, options)
    : await dialog.showOpenDialog(options);

  if (result.canceled || result.filePaths.length === 0) {
    return {canceled: true, folderPath: null};
  }

  return {canceled: false, folderPath: result.filePaths[0]};
});

ipcMain.handle(
  SELECT_THUMBNAIL_OUTPUT_CHANNEL,
  async (event: IpcMainInvokeEvent, defaultName?: string) => {
    assertTrustedSender(event);

    const safeFileName =
      typeof defaultName === "string" && defaultName.trim()
        ? path.basename(defaultName.trim())
        : `gk-quiz-thumbnail-${Date.now()}.png`;
    const finalName = safeFileName.toLowerCase().endsWith(".png")
      ? safeFileName
      : `${safeFileName}.png`;

    const options = {
      title: "Thumbnail PNG कहाँ Save करें",
      defaultPath: path.join(app.getPath("downloads"), finalName),
      filters: [{name: "PNG image", extensions: ["png"]}],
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
  },
);

ipcMain.handle(
  RENDER_THUMBNAIL_CHANNEL,
  async (event: IpcMainInvokeEvent, input: ThumbnailRequest) => {
    assertTrustedSender(event);

    if (activeRender) {
      throw new Error("एक video पहले से बन रही है।");
    }

    if (!path.isAbsolute(input.outputPath)) {
      throw new Error("Output path must be absolute.");
    }

    const targetPath = input.avoidOverwrite
      ? ensureUniqueOutputPath(input.outputPath)
      : input.outputPath;

    const result = await renderThumbnail({
      isPackaged: app.isPackaged,
      outputPath: targetPath,
      projectRoot: app.getAppPath(),
      aspectRatio: input.aspectRatio,
      templateId: input.templateId,
      titleText: input.titleText,
      brandName: input.brandName,
      brandLogoSrc: input.brandLogoSrc,
      topicImageSrc: input.topicImageSrc ?? null,
      partLabel: input.partLabel,
      questionCount: input.questionCount,
      onUpdate: sendRenderUpdate,
    });

    if (!input.skipReveal) {
      shell.showItemInFolder(result.outputPath);
    }
    return result;
  },
);

ipcMain.handle(OPEN_PATH_CHANNEL, async (event: IpcMainInvokeEvent, targetPath: string) => {
  assertTrustedSender(event);
  if (typeof targetPath === "string" && path.isAbsolute(targetPath)) {
    await shell.openPath(targetPath);
  }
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

    const targetOutputPath = input.avoidOverwrite
      ? ensureUniqueOutputPath(input.outputPath)
      : input.outputPath;

    setWindowProgressBar(INDETERMINATE_PROGRESS_BAR);
    const {cancel, cancelSignal} = makeCancelSignal();
    cancelActiveRender = cancel;
    activeRender = renderVideo({
      isPackaged: app.isPackaged,
      outputPath: targetOutputPath,
      projectRoot: app.getAppPath(),
      aspectRatio: input.aspectRatio,
      templateId: input.templateId,
      titleText: input.titleText,
      brandName: input.brandName,
      brandLogoSrc: input.brandLogoSrc,
      introText: input.introText ?? "",
      outroText: input.outroText ?? "",
      questions: input.questions,
      readOptions: input.readOptions ?? true,
      speakQuestionNumber: input.speakQuestionNumber ?? false,
      countdownSeconds: input.countdownSeconds,
      showExplanation: input.showExplanation ?? false,
      autoRealPhotos: input.visualMode ? input.visualMode !== "cartoon" : (input.autoRealPhotos ?? true),
      visualMode: input.visualMode ?? "auto",
      enableVfx: input.enableVfx ?? true,
      showTopicLabels: input.showTopicLabels ?? true,
      enableAntiRepeat: input.enableAntiRepeat ?? true,
      enableOverlayProps: input.enableOverlayProps ?? true,
      unsplashAccessKey: input.unsplashAccessKey?.trim() || undefined,
      imageCacheDir: path.join(app.getPath("userData"), "gk-image-cache"),
      voiceId: input.voiceId,
      customIntroAudioPath: input.customIntroAudioPath ?? null,
      customOutroAudioPath: input.customOutroAudioPath ?? null,
      bgMusicEnabled: input.bgMusicEnabled ?? true,
      bgMusicTrackId: input.bgMusicTrackId,
      customMusicPath: input.customMusicPath ?? null,
      bgMusicVolume: input.bgMusicVolume ?? 50,
      transitionSoundEnabled: input.transitionSoundEnabled ?? true,
      voicePresets: input.voicePresets,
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

      try {
        const txtPath = result.outputPath.replace(/\.mp4$/i, "") + ".txt";
        const cleanTitle = (input.titleText || input.brandName || "GK Quiz").trim();
        const brand = (input.brandName || "GK Quiz").trim();
        const brandTag = brand.replace(/[^A-Za-z0-9]+/g, "");
        const fifthTag = brandTag ? `#${brandTag}` : "#QuizChallenge";
        const description = `${cleanTitle}\n${brand} के इस GK Quiz में ${input.questions.length} सवाल हैं। कितने सही हुए? Comment में ज़रूर बताएं और ऐसे और quiz के लिए Follow / Subscribe करें!`;
        const hashtags = `#GKQuiz #HindiGK #Shorts #GeneralKnowledge ${fifthTag}`;
        await writeFile(txtPath, `${cleanTitle}\n\n${description}\n\n${hashtags}\n`, "utf8");
      } catch {
        // ignore sidecar .txt write failure so finished video is never marked failed
      }

      if (!input.skipReveal) {
        shell.showItemInFolder(result.outputPath);
      }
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
