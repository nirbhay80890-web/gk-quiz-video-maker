import {contextBridge, ipcRenderer} from "electron";
import type {AspectRatio} from "../remotion/types";
import {
  CANCEL_RENDER_CHANNEL,
  OPEN_PATH_CHANNEL,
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
  type CancelRenderResult,
  type OpenCsvResult,
  type OpenLogoResult,
  type OpenMusicResult,
  type RemotionElectronApi,
  type RenderResult,
  type RenderUpdate,
  type SaveDialogResult,
  type SelectFolderResult,
  type ThumbnailResult,
} from "./electron-api";

const api: RemotionElectronApi = {
  selectRenderOutput: (aspectRatio?: AspectRatio) => {
    return ipcRenderer.invoke(
      SELECT_RENDER_OUTPUT_CHANNEL,
      aspectRatio,
    ) as Promise<SaveDialogResult>;
  },
  selectThumbnailOutput: (defaultName?: string) => {
    return ipcRenderer.invoke(
      SELECT_THUMBNAIL_OUTPUT_CHANNEL,
      defaultName,
    ) as Promise<SaveDialogResult>;
  },
  selectThumbnailImage: () => {
    return ipcRenderer.invoke(SELECT_THUMBNAIL_IMAGE_CHANNEL) as Promise<OpenLogoResult>;
  },
  selectOutputFolder: () => {
    return ipcRenderer.invoke(SELECT_OUTPUT_FOLDER_CHANNEL) as Promise<SelectFolderResult>;
  },
  selectCsvFile: () => {
    return ipcRenderer.invoke(SELECT_CSV_FILE_CHANNEL) as Promise<OpenCsvResult>;
  },
  saveSampleCsv: (content: string) => {
    return ipcRenderer.invoke(SAVE_SAMPLE_CSV_CHANNEL, content) as Promise<SaveDialogResult>;
  },
  selectLogoFile: () => {
    return ipcRenderer.invoke(SELECT_LOGO_FILE_CHANNEL) as Promise<OpenLogoResult>;
  },
  selectMusicFile: () => {
    return ipcRenderer.invoke(SELECT_MUSIC_FILE_CHANNEL) as Promise<OpenMusicResult>;
  },
  openFolder: (folderPath: string) => {
    return ipcRenderer.invoke(OPEN_PATH_CHANNEL, folderPath) as Promise<void>;
  },
  renderVideo: (input) => {
    return ipcRenderer.invoke(RENDER_VIDEO_CHANNEL, input) as Promise<RenderResult>;
  },
  renderThumbnail: (input) => {
    return ipcRenderer.invoke(RENDER_THUMBNAIL_CHANNEL, input) as Promise<ThumbnailResult>;
  },
  cancelRender: () => {
    return ipcRenderer.invoke(CANCEL_RENDER_CHANNEL) as Promise<CancelRenderResult>;
  },
  onRenderUpdate: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, update: RenderUpdate) => {
      listener(update);
    };

    ipcRenderer.on(RENDER_PROGRESS_CHANNEL, handler);

    return () => {
      ipcRenderer.removeListener(RENDER_PROGRESS_CHANNEL, handler);
    };
  },
};

contextBridge.exposeInMainWorld("remotionElectron", api);
