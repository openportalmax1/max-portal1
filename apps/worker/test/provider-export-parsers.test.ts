import { describe, expect, it } from "vitest";
import { parseCopilotActivityCsv } from "../src/bemax/import/copilot-export.js";
import { parseGeminiTakeoutJson } from "../src/bemax/import/gemini-takeout.js";

const digest = "a".repeat(64);
const options = { ownerId: "trusted-owner", sourceFilename: "owner-export.csv", contentDigest: digest };

describe("Copilot activity CSV parser", () => {
  it("normalizes prompt/response rows while preserving conversation IDs and CSV quoting", async () => {
    const csv = [
      "Conversation ID,Message ID,Timestamp,Title,Prompt,Response",
      'chat-1,act-1,2026-12-01T12:00:00Z,"Planning","What is MAX, exactly?","MAX is a governed digital-space system."',
      'chat-1,act-2,2026-12-01T12:02:00Z,"Planning","Continue the plan","Keep provenance and owner scope."',
    ].join("\r\n");
    const parsed = await parseCopilotActivityCsv(csv, options);
    expect(parsed).toMatchObject({
      ownerId: "trusted-owner",
      provider: "microsoft_copilot",
      parserVersion: "copilot-activity-csv-v1",
      conversationCount: 1,
      messageCount: 4,
      skippedCount: 0,
    });
    expect(parsed.messages[0]).toMatchObject({ role: "user", text: "What is MAX, exactly?", sourceConversationId: "chat-1" });
    expect(parsed.messages[1]).toMatchObject({ role: "assistant", authorName: "Copilot", branchParentId: "act-1:user" });
    expect(parsed.messages[3]?.text).toBe("Keep provenance and owner scope.");
  });

  it("isolates rows when the export has no stable conversation identifier", async () => {
    const csv = "Prompt,Response\nHello,Hi\nNext,Again";
    const parsed = await parseCopilotActivityCsv(csv, options);
    expect(parsed.conversationCount).toBe(2);
    expect(parsed.messages[0]?.sourceConversationId).not.toBe(parsed.messages[2]?.sourceConversationId);
  });

  it("rejects unknown CSV schemas rather than guessing at columns", async () => {
    await expect(parseCopilotActivityCsv("Date,Activity\n2026-01-01,Used Copilot", options))
      .rejects.toThrow("Unsupported Copilot CSV schema");
  });

  it("requires a trusted owner context and valid archive digest", async () => {
    await expect(parseCopilotActivityCsv("Prompt,Response\nHi,Hello", { ...options, ownerId: " " }))
      .rejects.toThrow("Authenticated MAX owner identity");
    await expect(parseCopilotActivityCsv("Prompt,Response\nHi,Hello", { ...options, contentDigest: "bad" }))
      .rejects.toThrow("Invalid Copilot archive digest");
  });
});

describe("Gemini Takeout My Activity parser", () => {
  it("normalizes Gemini Apps activity entries and groups only by stable conversation URL", async () => {
    const json = JSON.stringify([
      {
        activityId: "activity-1",
        title: 'Prompted "What is MAX?"',
        time: "2026-12-01T12:00:00.000Z",
        detailsUrl: "https://gemini.google.com/app/chat-1",
        safeHtmlItem: [{ html: "<p>MAX is a governed system &amp; architecture.</p>" }],
      },
      {
        activityId: "activity-2",
        title: 'Prompted "Continue the architecture"',
        time: "2026-12-01T12:02:00.000Z",
        detailsUrl: "https://gemini.google.com/app/chat-1",
        safeHtmlItem: [{ html: "<p><script>doNotRun()</script>Continue with source lanes.</p><img src='https://invalid.example/image.png'>" }],
      },
      { activityId: "activity-3", title: "Used Gemini Apps", safeHtmlItem: [] },
    ]);
    const parsed = await parseGeminiTakeoutJson(json, { ...options, sourceFilename: "MyActivity.json" });
    expect(parsed).toMatchObject({
      ownerId: "trusted-owner",
      provider: "google_gemini",
      parserVersion: "gemini-takeout-myactivity-v1",
      conversationCount: 1,
      messageCount: 4,
      skippedCount: 1,
    });
    expect(parsed.messages[0]).toMatchObject({ role: "user", text: "What is MAX?", sourceConversationId: "chat-1" });
    expect(parsed.messages[1]?.text).toContain("governed system & architecture");
    expect(parsed.messages[3]?.text).toBe("Continue with source lanes.");
    expect(parsed.messages[3]?.partKinds).toContain("opaque_media");
    expect(parsed.messages[3]?.text).not.toContain("doNotRun");
  });

  it("does not guess conversation grouping from timestamps when stable IDs are absent", async () => {
    const json = JSON.stringify([
      { activityId: "a", title: 'Prompted "One"', time: "2026-12-01T12:00:00Z", safeHtmlItem: [{ html: "<p>Answer one</p>" }] },
      { activityId: "b", title: 'Prompted "Two"', time: "2026-12-01T12:00:01Z", safeHtmlItem: [{ html: "<p>Answer two</p>" }] },
    ]);
    const parsed = await parseGeminiTakeoutJson(json, { ...options, sourceFilename: "MyActivity.json" });
    expect(parsed.conversationCount).toBe(2);
    expect(parsed.messages[0]?.sourceConversationId).not.toBe(parsed.messages[2]?.sourceConversationId);
  });

  it("rejects unrecognized Takeout formats and generic activity titles", async () => {
    await expect(parseGeminiTakeoutJson(JSON.stringify({ gems: [] }), { ...options, sourceFilename: "MyActivity.json" }))
      .rejects.toThrow("Unsupported Gemini Takeout JSON");
    await expect(parseGeminiTakeoutJson(JSON.stringify([{ title: "Used Gemini Apps", safeHtmlItem: [] }]), { ...options, sourceFilename: "MyActivity.json" }))
      .rejects.toThrow("no usable Gemini Apps activity");
  });

  it("requires a trusted owner context", async () => {
    await expect(parseGeminiTakeoutJson("[]", { ...options, ownerId: " ", sourceFilename: "MyActivity.json" }))
      .rejects.toThrow("Authenticated MAX owner identity");
  });
});
