import {contextBridge, ipcRenderer} from "electron";
import {
  CANCEL_RENDER_CHANNEL,
  RENDER_PROGRESS_CHANNEL,
  RENDER_VIDEO_CHANNEL,
  SAVE_SAMPLE_CSV_CHANNEL,
  SELECT_CSV_FILE_CHANNEL,
  SELECT_LOGO_FILE_CHANNEL,
  SELECT_RENDER_OUTPUT_CHANNEL,
  type CancelRenderResult,
  type OpenCsvResult,
  type OpenLogoResult,
  type RemotionElectronApi,
  type RenderResult,
  type RenderUpdate,
  type SaveDialogResult,
} from "./electron-api";

const api: RemotionElectronApi = {
  selectRenderOutput: () => {
    return ipcRenderer.invoke(SELECT_RENDER_OUTPUT_CHANNEL) as Promise<SaveDialogResult>;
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
  renderVideo: (input) => {
    return ipcRenderer.invoke(RENDER_VIDEO_CHANNEL, input) as Promise<RenderResult>;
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
