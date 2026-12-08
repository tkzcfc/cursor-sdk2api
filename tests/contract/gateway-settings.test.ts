import { mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vitest";
import { applyGrokFastDefault } from "../../src/sdk/grok-fast.js";
import { api, closeTestApp, startTestApp, type TestContext } from "../helpers/app.js";

let ctx: TestContext | undefined;

afterEach(async () => {
  if (ctx) await closeTestApp(ctx);
  ctx = undefined;
});

test("applyGrokFastDefault only injects the SDK fast flag for Grok models", () => {
  expect(applyGrokFastDefault("claude-sonnet-4-6", undefined, true)).toBeUndefined();
  expect(applyGrokFastDefault("composer-2.5", [{ id: "effort", value: "high" }], true)).toEqual([
    { id: "effort", value: "high" },
  ]);
  expect(applyGrokFastDefault("grok-4.6", undefined, false)).toEqual([{ id: "fast", value: "false" }]);
  expect(applyGrokFastDefault("GROK-4.6", [], true)).toEqual([{ id: "fast", value: "true" }]);
  expect(applyGrokFastDefault("grok-4.6", [{ id: "fast", value: "false" }], true)).toEqual([
    { id: "fast", value: "false" },
  ]);
});

test("settings default to normal mode and persist across gateway restarts", async () => {
  const stateDir = mkdtempSync(join(tmpdir(), "cursor-sdk2api-settings-"));
  ctx = await startTestApp({ config: { stateDir } });

  const initial = await fetch(`${ctx.url}/v0/management/settings`);
  expect(initial.status).toBe(200);
  expect(await initial.json()).toEqual({ grok_fast: false, agent_protocol: "http2" });

  const invalid = await fetch(`${ctx.url}/v0/management/settings`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ grok_fast: "true" }),
  });
  expect(invalid.status).toBe(400);

  const updated = await fetch(`${ctx.url}/v0/management/settings`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ grok_fast: true }),
  });
  expect(updated.status).toBe(200);
  expect(await updated.json()).toEqual({ grok_fast: true, agent_protocol: "http2" });
  expect(statSync(join(stateDir, "gateway-settings.json")).mode & 0o777).toBe(0o600);

  await closeTestApp(ctx);
  ctx = await startTestApp({ config: { stateDir } });
  const restored = await fetch(`${ctx.url}/v0/management/settings`);
  expect(await restored.json()).toEqual({ grok_fast: true, agent_protocol: "http2" });
});

test("Grok requests receive the saved fast default and honor an explicit override", async () => {
  ctx = await startTestApp({
    sdk: { scripts: [[{ type: "text", chunks: ["ok"] }]] },
  });

  const defaultRes = await api(ctx, "/v1/messages", {
    method: "POST",
    body: JSON.stringify({
      model: "grok-4.6",
      max_tokens: 32,
      messages: [{ role: "user", content: "hi" }],
    }),
  });
  expect(defaultRes.status).toBe(200);
  expect(ctx.sdk.lastCreate?.modelId).toBe("grok-4.6");
  expect(ctx.sdk.lastCreate?.modelParams).toEqual([{ id: "fast", value: "false" }]);

  const other = await api(ctx, "/v1/messages", {
    method: "POST",
    body: JSON.stringify({
      model: "composer-2.5",
      max_tokens: 32,
      messages: [{ role: "user", content: "hi" }],
    }),
  });
  expect(other.status).toBe(200);
  expect(ctx.sdk.lastCreate?.modelId).toBe("composer-2.5");
  expect(ctx.sdk.lastCreate?.modelParams?.some((param) => param.id === "fast")).toBeFalsy();

  const saved = await fetch(`${ctx.url}/v0/management/settings`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ grok_fast: true }),
  });
  expect(saved.status).toBe(200);

  const settingsAfter = await fetch(`${ctx.url}/v0/management/settings`);
  expect(await settingsAfter.json()).toEqual({ grok_fast: true, agent_protocol: "http2" });

  const beforeCreates = ctx.sdk.createCalls.length;
  const fastRes = await api(ctx, "/v1/messages", {
    method: "POST",
    body: JSON.stringify({
      model: "grok-4.6",
      max_tokens: 32,
      messages: [{ role: "user", content: "after-toggle" }],
    }),
  });
  expect(fastRes.status).toBe(200);
  expect(ctx.sdk.createCalls.length).toBe(beforeCreates + 1);
  expect(ctx.sdk.lastCreate?.modelId).toBe("grok-4.6");
  expect(ctx.sdk.lastCreate?.modelParams).toEqual([{ id: "fast", value: "true" }]);

  const override = await api(ctx, "/v1/messages", {
    method: "POST",
    body: JSON.stringify({
      model: "grok-4.6",
      cursor_model_params: [{ id: "fast", value: "false" }],
      max_tokens: 32,
      messages: [{ role: "user", content: "hi" }],
    }),
  });
  expect(override.status).toBe(200);
  expect(ctx.sdk.lastCreate?.modelParams).toEqual([{ id: "fast", value: "false" }]);
});

test("agent_protocol persists and can switch to http1", async () => {
  const stateDir = mkdtempSync(join(tmpdir(), "cursor-sdk2api-agent-protocol-"));
  ctx = await startTestApp({ config: { stateDir } });

  const updated = await fetch(`${ctx.url}/v0/management/settings`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ agent_protocol: "http1" }),
  });
  expect(updated.status).toBe(200);
  expect(await updated.json()).toEqual({ grok_fast: false, agent_protocol: "http1" });

  const health = await fetch(`${ctx.url}/health`);
  expect(health.status).toBe(200);
  const healthJson = await health.json() as {
    network: { agent_transport: string; agent_protocol?: string; proxy_configured: boolean };
  };
  expect(healthJson.network.agent_protocol).toBe("http1");
  if (!healthJson.network.proxy_configured) {
    expect(healthJson.network.agent_transport).toBe("http1-direct");
  }

  await closeTestApp(ctx);
  ctx = await startTestApp({ config: { stateDir } });
  const restored = await fetch(`${ctx.url}/v0/management/settings`);
  expect(await restored.json()).toEqual({ grok_fast: false, agent_protocol: "http1" });
});
