import { describe, expect, test, beforeEach, afterEach, spyOn } from "bun:test";
import * as core from "@actions/core";
import { checkWritePermissions } from "../src/github/validation/permissions";
import type { ParsedGitHubContext } from "../src/github/context";

const baseContext: ParsedGitHubContext = {
  runId: "123",
  eventName: "issue_comment",
  eventAction: "created",
  repository: {
    owner: "owner",
    repo: "repo",
    full_name: "owner/repo",
  },
  actor: "tester",
  payload: {
    action: "created",
    issue: { number: 1, body: "", title: "", user: { login: "owner" } },
    comment: { id: 1, body: "@claude ping", user: { login: "tester" } },
  } as any,
  entityNumber: 1,
  isPR: false,
  inputs: {
    mode: "tag",
    triggerPhrase: "@claude",
    assigneeTrigger: "",
    labelTrigger: "",
    allowedTools: [],
    disallowedTools: [],
    customInstructions: "",
    directPrompt: "",
    overridePrompt: "",
    branchPrefix: "claude/",
    useStickyComment: false,
    additionalPermissions: new Map(),
    useCommitSigning: false,
  },
};

describe("checkWritePermissions", () => {
  let infoSpy: any;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    infoSpy = spyOn(core, "info").mockImplementation(() => {});
    process.env.GITEA_API_URL = "https://gitea.example.com/api/v1";
  });

  afterEach(() => {
    infoSpy.mockRestore();
    process.env = { ...originalEnv };
  });

  test("returns true immediately in Gitea environments", async () => {
    const client = { api: { getBaseUrl: () => "https://gitea.example.com/api/v1" } } as any;
    const result = await checkWritePermissions(client, baseContext);
  const createMockOctokit = (permission: string) => {
    return {
      repos: {
        getCollaboratorPermissionLevel: async () => ({
          data: { permission },
        }),
      },
    } as any;
  };
  const createContext = (): ParsedGitHubContext => ({
    runId: "1234567890",
    eventName: "issue_comment",
    eventAction: "created",
    repository: {
      full_name: "test-owner/test-repo",
      owner: "test-owner",
      repo: "test-repo",
    },
    actor: "test-user",
    payload: {
      action: "created",
      issue: {
        number: 1,
        title: "Test Issue",
        body: "Test body",
        user: { login: "test-user" },
      comment: {
        id: 123,
        body: "@claude test",
        html_url:
          "https://github.com/test-owner/test-repo/issues/1#issuecomment-123",
    } as any,
    entityNumber: 1,
    isPR: false,
    inputs: {
      prompt: "",
      triggerPhrase: "@claude",
      assigneeTrigger: "",
      labelTrigger: "",
      branchPrefix: "claude/",
      useStickyComment: false,
      useCommitSigning: false,
      sshSigningKey: "",
      botId: String(CLAUDE_APP_BOT_ID),
      botName: CLAUDE_BOT_LOGIN,
      allowedBots: "",
      allowedNonWriteUsers: "",
      trackProgress: false,
      includeFixLinks: true,
  });
  test("should return true for admin permissions", async () => {
    const mockOctokit = createMockOctokit("admin");
    const context = createContext();
    const result = await checkWritePermissions(mockOctokit, context);

    expect(result).toBe(true);
    expect(infoSpy).toHaveBeenCalledWith(
      "Detected Gitea environment (https://gitea.example.com/api/v1), assuming actor has permissions",
    );
  });
});
