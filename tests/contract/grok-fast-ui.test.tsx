import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { HomePage, type HomeCopy } from "../../web/src/pages/HomePage";

const copy: HomeCopy = {
  kicker: "",
  title: "",
  dashTitle: "",
  status: "Status",
  net: "Net",
  api: "",
  version: "Version",
  instance: "Instance",
  runtime: "",
  fleet: "Fleet",
  controlTitle: "Runtime",
  apiTitle: "API URL",
  process: "Process",
  processUp: "Up",
  processDown: "Down",
  refresh: "Refresh",
  refreshing: "Refreshing",
  firstKey: "Key",
  noKey: "No key",
  localUrl: "URL",
  reachable: "Reachable",
  waitingLink: "Waiting",
  messagesHint: "",
  chatHint: "",
  responsesHint: "",
  verdictGood: "",
  verdictWarn: "",
  verdictIdle: "",
  verdictOffline: "",
  verdictGoodBody: "",
  verdictWarnBody: "",
  verdictIdleBody: "",
  verdictOfflineBody: "",
  nextKicker: "",
  nextTitle: "",
  nextQuota: "",
  nextQuotaDesc: "",
  nextAuth: "",
  nextAuthDesc: "",
  nextPlay: "",
  nextPlayDesc: "",
  nextStart: "",
  nextStartDesc: "",
  quickStart: "",
  quotaPageKicker: "",
  quotaPageTitle: "",
  quotaDesc: "",
  manage: "Manage",
  authTitle: "",
  authMeta: "",
  tryPlay: "",
  origin: "",
  copy: "Copy",
  copied: "Copied",
  totalAccounts: "Total",
  tested: "Tested",
  failed: "Failed",
  quotaKnown: "Quota",
  quotaHint: "",
  fableOnShort: "on",
  fableOffShort: "off",
  breakdown: "",
  testAll: "",
  noAccounts: "",
  quotaMissing: "",
  cursorQuota: "",
  grokBotQuota: "",
  grokBotMissing: "",
  remainingPrefix: "",
  resetPrefix: "",
  runtimeSdk: "",
  runtimeSand: "",
  runtimeHint: "",
  runtimeSandOff: "",
  fableOn: "",
  fableOff: "",
  fableUnknown: "",
  testing: "",
  test: "",
  testFail: "",
  open: "",
  headers: ["a", "b", "c", "d"],
  add: "",
  adding: "",
  keyPlaceholder: "",
  keyHelp: "",
  remove: "",
  grokFastTitle: "Grok request mode",
  grokFastNormal: "Normal",
  grokFastFast: "Fast",
  grokFastHint: "Sets the SDK fast parameter for Grok models.",
  grokFastError: "Could not save Grok request mode.",
};

function render(overrides: Partial<Parameters<typeof HomePage>[0]> = {}) {
  return renderToStaticMarkup(
    createElement(HomePage, {
      t: copy,
      origin: "http://127.0.0.1:28090",
      copied: "",
      ready: "Ready",
      readyOk: true,
      sdk: "1.0.30",
      version: "0.4.0",
      instance: "inst_abc",
      network: "direct",
      refreshing: false,
      roster: [],
      onCopy: () => undefined,
      onRefresh: () => undefined,
      grokFast: false,
      grokFastSaving: false,
      grokFastError: "",
      onGrokFast: () => undefined,
      ...overrides,
    }),
  );
}

test("home settings show Normal selected from backend state", () => {
  const html = render({ grokFast: false });
  expect(html).toContain("Grok request mode");
  expect(html).toContain("Normal");
  expect(html).toContain("Fast");
  expect(html).toContain("Sets the SDK fast parameter for Grok models.");
  expect(html).toContain('aria-pressed="true"');
  expect(html).toContain('aria-pressed="false"');
  expect(html).toContain("<span>Normal</span>");
  expect(html).toContain("<span>Fast</span>");
});

test("home settings show Fast selected and surface a save failure", () => {
  const html = render({ grokFast: true, grokFastError: copy.grokFastError });
  expect(html).toContain('role="alert"');
  expect(html).toContain("Could not save Grok request mode.");
  expect(html).toContain("<span>Fast</span>");
  expect(html).toContain('aria-pressed="true"');
});
