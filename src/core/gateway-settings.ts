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

export type AgentProtocol = "http1" | "http2";

export interface GatewaySettings {
  grokFast: boolean;
  agentProtocol: AgentProtocol;
}

interface GatewaySettingsFile {
  version: 1;
  grok_fast: boolean;
  agent_protocol?: AgentProtocol;
}

const DEFAULT_SETTINGS: GatewaySettings = { grokFast: false, agentProtocol: "http2" };
const FILE_NAME = "gateway-settings.json";

function isAgentProtocol(value: unknown): value is AgentProtocol {
  return value === "http1" || value === "http2";
}

function isSettingsFile(value: unknown): value is GatewaySettingsFile {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Partial<GatewaySettingsFile>;
  if (record.version !== 1 || typeof record.grok_fast !== "boolean") return false;
  if (record.agent_protocol !== undefined && !isAgentProtocol(record.agent_protocol)) return false;
  return true;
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
      return {
        grokFast: parsed.grok_fast,
        agentProtocol: parsed.agent_protocol ?? DEFAULT_SETTINGS.agentProtocol,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  set(next: GatewaySettings): GatewaySettings {
    const stored: GatewaySettingsFile = {
      version: 1,
      grok_fast: next.grokFast,
      agent_protocol: next.agentProtocol,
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

export function publicGatewaySettings(settings: GatewaySettings): {
  grok_fast: boolean;
  agent_protocol: AgentProtocol;
} {
  return {
    grok_fast: settings.grokFast,
    agent_protocol: settings.agentProtocol,
  };
}
