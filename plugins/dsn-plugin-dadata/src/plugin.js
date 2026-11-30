
import { definePlugin } from '@dsnewline/core';
import { DadataService } from './services/dadata.service.js';

let service = null;

export function getDadataService() {
  if (!service) {
    throw new Error('DaData plugin is not configured or started');
  }

  return service;
}

export default definePlugin({
  manifest: {
    id: 'app.dsn-plugin-dadata',
    name: 'DSN DaData',
    version: '0.1.0',
    apiVersion: 1,
    dependencies: [],
  },

  async start(context) {
    const apiKey = process.env.DADATA_API_KEY;

    if (!apiKey?.trim()) {
      return;
    }

    service = new DadataService({ apiKey });
  },

  async stop(context) {
    service = null;
  },
});
