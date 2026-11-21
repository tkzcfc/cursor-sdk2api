import {
  chmodSync,
  existsSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { ensurePrivateDir } from "./lineage-store.js";

export interface GatewaySettings {
  grokFast: boolean;
}

interface GatewaySettingsFile {
  version: 1;
  grok_fast: boolean;
}

const DEFAULT_SETTINGS: GatewaySettings = { grokFast: false };
const FILE_NAME = "gateway-settings.json";

function isSettingsFile(value: unknown): value is GatewaySettingsFile {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Partial<GatewaySettingsFile>;
  return record.version === 1 && typeof record.grok_fast === "boolean";
}

export class GatewaySettingsStore {
  readonly path: string;

  constructor(stateDir: string) {
    ensurePrivateDir(stateDir);
    this.path = join(stateDir, FILE_NAME);
  }

  get(): GatewaySettings {
    if (!existsSync(this.path)) return { ...DEFAULT_SETTINGS };
    try {
      const parsed = JSON.parse(readFileSync(this.path, "utf8")) as unknown;
      if (!isSettingsFile(parsed)) return { ...DEFAULT_SETTINGS };
      return { grokFast: parsed.grok_fast };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  set(next: GatewaySettings): GatewaySettings {
    const stored: GatewaySettingsFile = {
      version: 1,
      grok_fast: next.grokFast,
    };
    const tmp = `${this.path}.${process.pid}.${randomUUID()}.tmp`;
    try {
      writeFileSync(tmp, `${JSON.stringify(stored, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
      renameSync(tmp, this.path);
      try {
        chmodSync(this.path, 0o600);
      } catch {
        // best effort on filesystems that ignore mode
      }
    } catch (error) {
      try {
        unlinkSync(tmp);
      } catch {
        // best effort cleanup
      }
      throw error;
    }
    return this.get();
  }
}

export function publicGatewaySettings(settings: GatewaySettings): { grok_fast: boolean } {
  return { grok_fast: settings.grokFast };
}
