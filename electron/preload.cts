import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('sysforgeDesktop', {
  platform: process.platform,
  runtime: 'electron',
  offlineEnforced: true,
});
