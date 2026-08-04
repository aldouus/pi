import { describe, expect, test } from "vitest";
import type { SlashCommandInfo } from "../src/core/slash-commands.ts";
import { createHarness } from "./suite/harness.ts";

describe("command palette extension APIs", () => {
	test("includes built-in commands only when requested", async () => {
		let getCommands: ((options?: { includeBuiltins?: boolean }) => SlashCommandInfo[]) | undefined;
		const harness = await createHarness({
			extensionFactories: [
				(pi) => {
					pi.registerCommand("palette-test", { handler: async () => {} });
					getCommands = (options) => pi.getCommands(options);
				},
			],
		});

		try {
			expect(getCommands).toBeDefined();
			expect(getCommands?.().some((command) => command.source === "builtin")).toBe(false);
			expect(getCommands?.({ includeBuiltins: true }).find((command) => command.name === "settings")).toEqual({
				name: "settings",
				description: "Open settings menu",
				source: "builtin",
				sourceInfo: {
					path: "<builtin:settings>",
					source: "builtin",
					scope: "temporary",
					origin: "top-level",
					baseDir: undefined,
				},
			});
			expect(getCommands?.({ includeBuiltins: true }).some((command) => command.name === "palette-test")).toBe(true);
		} finally {
			harness.cleanup();
		}
	});
});
