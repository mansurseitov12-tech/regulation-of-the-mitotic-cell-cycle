import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["kk", "kk"],
    ["kz", "kk"],
    ["en", "en"],
    ["ru", undefined],
    ["fr", undefined],
  ])("resolves locale %s without changing the selected step", (requested, expected) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/", { step: 2, lang: requested });

    expect(matches.at(-1)?.search).toEqual({ step: 2, lang: expected });
  });

  it("keeps the locale when the step is invalid", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/", { step: 99, lang: "en" });

    expect(matches.at(-1)?.search).toEqual({ step: undefined, lang: "en" });
  });
});
