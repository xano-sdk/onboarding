import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogueEndpoint, fetchCatalogue } from "../src/catalogue.js";

describe("catalogueEndpoint", () => {
  it("reads the catalogue file on Xano's CDN by default", () => {
    expect(catalogueEndpoint(undefined)).toBe("https://cdn.xano.com/releases/marketplace/index.json");
    expect(catalogueEndpoint("  ")).toBe("https://cdn.xano.com/releases/marketplace/index.json");
  });

  it("reads a .json override as the catalogue file itself", () => {
    expect(catalogueEndpoint("https://files.example/catalogue.json?v=2")).toBe(
      "https://files.example/catalogue.json?v=2",
    );
  });

  it("appends the catalogue route to any other override, keeping its path", () => {
    expect(catalogueEndpoint("https://instance.example/tenant/abcd/")).toBe(
      "https://instance.example/tenant/abcd/api:marketplace/plugins",
    );
  });
});

describe("fetchCatalogue", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("leaves out a withdrawn listing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json([
          { npm_package: "@xano-sdk/auth", title: "Auth", listed: true },
          { npm_package: "@xano-sdk/gone", title: "Gone", listed: false },
        ]),
      ),
    );
    const { entries, error } = await fetchCatalogue();
    expect(error).toBeNull();
    expect(entries.map((e) => e.npmPackage)).toEqual(["@xano-sdk/auth"]);
  });
});
