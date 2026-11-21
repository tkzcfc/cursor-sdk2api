export type ModelParam = { id: string; value: string };

/** Apply the gateway default for the Cursor SDK `fast` parameter on Grok models only. */
export function applyGrokFastDefault(
  modelId: string,
  params: ModelParam[] | undefined,
  grokFast: boolean,
): ModelParam[] | undefined {
  if (!modelId.toLowerCase().startsWith("grok")) return params;
  const list = params ? [...params] : [];
  if (list.some((param) => param.id === "fast")) return params;
  list.push({ id: "fast", value: grokFast ? "true" : "false" });
  return list;
}
