
import { definePlugin } from "@dsnewline/core";
import { ProtocolError } from "@dsnewline/protocol";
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

function payloadObject(value) {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    throw new ProtocolError("VALIDATION_FAILED");
  }
  return value;
}

function suggestionInput(value) {
  const input = payloadObject(value);
  if (
    Object.keys(input).some(key => !["query", "count"].includes(key)) ||
    typeof input.query !== "string" ||
    input.query.trim().length === 0 ||
    input.query.length > 300 ||
    (input.count !== undefined &&
      (!Number.isSafeInteger(input.count) || input.count < 1 || input.count > 20))
  ) {
    throw new ProtocolError("VALIDATION_FAILED");
  }
  return [input.query.trim(), input.count ?? 10];
}

function findInput(value, field, pattern) {
  const input = payloadObject(value);
  if (
    Object.keys(input).length !== 1 ||
    typeof input[field] !== "string" ||
    !pattern.test(input[field])
  ) {
    throw new ProtocolError("VALIDATION_FAILED");
  }
  return input[field];
}

const operationDefinitions = [
  ["dadata.address.suggest", "suggestAddress"],
  ["dadata.company.suggest", "suggestCompany"],
  ["dadata.bank.suggest", "suggestBank"],
  ["dadata.name.suggest", "suggestName"],
  ["dadata.email.suggest", "suggestEmail"],
];

export function createOperations(services) {
  if (!services || typeof services.createSecrets !== "function") {
    throw new Error("DSN API plugin services are required");
  }

  function secretsFor(context) {
    const scopeId = context.session?.tenantId;
    if (typeof scopeId !== "string" || !scopeId) {
      throw new ProtocolError("UNAUTHORIZED");
    }
    return services.createSecrets(
      DADATA_PLUGIN_ID,
      scopeId,
      ["DADATA_API_KEY"],
    );
  }

  const operations = operationDefinitions.map(([name, method]) => ({
    name,
    policy: {
      access: "protected",
      permission: `plugins.dadata.${name.slice("dadata.".length)}`,
      resource: "application",
    },
    async handler({ request, context }) {
      const [query, count] = suggestionInput(request.payload);
      const service = await createDadataService(secretsFor(context));
      return service[method](query, count);
    },
  }));

  operations.push(
    {
      name: "dadata.company.find",
      policy: { access: "protected", permission: "plugins.dadata.company.find", resource: "application" },
      async handler({ request, context }) {
        const inn = findInput(request.payload, "inn", /^(\d{10}|\d{12})$/);
        const service = await createDadataService(secretsFor(context));
        return service.findCompany(inn);
      },
    },
    {
      name: "dadata.bank.find",
      policy: { access: "protected", permission: "plugins.dadata.bank.find", resource: "application" },
      async handler({ request, context }) {
        const bic = findInput(request.payload, "bic", /^\d{9}$/);
        const service = await createDadataService(secretsFor(context));
        return service.findBank(bic);
      },
    },
  );

  return operations;
}

const plugin = definePlugin({
  manifest,

  async start(context) {
    context.logger.info("DaData plugin started");
  },

  async stop(context) {
    context.logger.info("DaData plugin stopped");
  },
});

export default plugin;
