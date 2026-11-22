/**
 * Frozen @cursor/sdk 1.4.2 ESM client-type patch fence.
 * Hashes were taken from the official 1.4.2 npm tarball and must match the
 * installed tree. Do not reuse 1.0.30 hashes or file names.
 */

export interface SandPatchSpec {
  readonly file: string;
  readonly from: string;
  readonly to: string;
  readonly expected: number;
}

export interface SandPatchedFileContract {
  readonly file: string;
  readonly originalSha256: string;
  readonly targetSha256: string;
}

export const SAND_SDK_PACKAGE_NAME = "@cursor/sdk";
export const SAND_SDK_VERSION = "1.4.2";

export const SAND_SDK_PATCHES: readonly SandPatchSpec[] = Object.freeze([
  {
    file: "dist/esm/index.js",
    from: '"x-cursor-client-type":"sdk"',
    to: '"x-cursor-client-type":"sand"',
    expected: 1,
  },
  {
    file: "dist/esm/index.js",
    from: 'set("x-cursor-client-type","sdk")',
    to: 'set("x-cursor-client-type","sand")',
    expected: 1,
  },
  {
    file: "dist/esm/977.js",
    from: '"x-cursor-client-type":"sdk"',
    to: '"x-cursor-client-type":"sand"',
    expected: 1,
  },
]);

export const SAND_SDK_PATCH_FILES: readonly SandPatchedFileContract[] = Object.freeze([
  {
    file: "dist/esm/index.js",
    originalSha256: "bbaa5f9f0856701126a285b7cc5b418cf4a8eefa01164513e431b0a2d1b7d1d1",
    targetSha256: "41c747918690ac51fbf778892d7422029656c4ec3752a3c13ffa176ef8480b26",
  },
  {
    file: "dist/esm/977.js",
    originalSha256: "7558b15f266fac1d2378a83f76b382468d1d298091fed531194dd00864a594bc",
    targetSha256: "ad65165b9528ad62d672a6f9802c4301a34165bcf7b8feda6e3400d29000aba0",
  },
]);

const derivedReplacementCount = SAND_SDK_PATCHES.reduce((sum, patch) => sum + patch.expected, 0);
if (derivedReplacementCount !== 3) {
  throw new Error("Sand patch contract must lock exactly 3 replacements for @cursor/sdk 1.4.2");
}

export const sandSdkPatchContract = Object.freeze({
  packageName: SAND_SDK_PACKAGE_NAME,
  sdkVersion: SAND_SDK_VERSION,
  expectedReplacementCount: 3,
  patches: SAND_SDK_PATCHES,
  files: SAND_SDK_PATCH_FILES,
});
