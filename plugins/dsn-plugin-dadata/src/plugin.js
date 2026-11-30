
import { definePlugin } from "@dsnewline/core";
import { DadataService } from "./services/dadata.service.js";

export const DADATA_PLUGIN_ID = "app.dsn-plugin-dadata";

export const manifest = Object.freeze({
  id: DADATA_PLUGIN_ID,
  name: "DSN DaData",
  version: "0.1.0",
  apiVersion: 1,
  dependencies: [],
});

export const configuration = Object.freeze({
  fields: [
    {
      key: "DADATA_API_KEY",
      label: "API-ключ DaData",
      type: "secret",
      required: true,
      description: "API-ключ из личного кабинета DaData",
    },
  ],
});

export async function createDadataService(secrets) {
  const apiKey = await secrets.get("DADATA_API_KEY");

  if (!apiKey) {
    throw new Error("DaData plugin is not configured");
  }

  return new DadataService({ apiKey });
}

export default definePlugin({
  manifest,

  async start(context) {
    // Plugin lifecycle initialization.
  },

  async stop(context) {
    // Plugin lifecycle cleanup.
  },
});
