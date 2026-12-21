import assert from "node:assert/strict";
import { test } from "node:test";
import { PluginAttachmentItemSchema } from "@getpaseo/plugin";
import { COMMENT_SOURCE, commentItem, commentNumber } from "../shared/comment.ts";
import { searchCommentItems } from "../server/composer.ts";

const passage = "Run the migration first.\n\n  Then restart the worker so it picks up the new schema.";

test("comment: the selected passage becomes a valid attachment, quoted and labelled for the agent", () => {
  const item = commentItem(passage, { id: "c1", n: 1 });
  assert.deepEqual(PluginAttachmentItemSchema.parse(item), item);
  assert.equal(item.identifier, "#1");
  // The chip shows the passage itself, on one line and cut short.
  assert.equal(item.title, "“Run the migration first. Then restart the worker so it picks…”");
  // The agent gets every line quoted, after a label that says what it is.
  assert.equal(item.text, "Commented text #1, quoted from an earlier reply in this chat. The user's message comments on it:\n> Run the migration first.\n>\n>   Then restart the worker so it picks up the new schema.");
  assert.equal(item.resourceType, "comment");
  assert.match(item.url, /^paseo:\/\/comment\/c1$/);
});

test("comment: a short passage stays whole, edges trimmed", () => {
  const item = commentItem("  use a queue  \n", { id: "c2", n: 3 });
  assert.equal(item.title, "“use a queue”");
  assert.equal(item.text.split("\n")[1], "> use a queue");
  assert.equal(item.identifier, "#3");
});

test("comment: numbers continue after the comments already attached, not their count", () => {
  assert.equal(commentNumber([]), 1);
  const attached = [{ sourceId: COMMENT_SOURCE, item: commentItem("a", { id: "x", n: 1 }) }, { sourceId: "agents", item: { identifier: "#7" } }, { sourceId: COMMENT_SOURCE, item: commentItem("b", { id: "y", n: 4 }) }];
  assert.equal(commentNumber(attached), 5);
});

test("comment: the source's picker lists nothing, comments come from the chat", async () => {
  assert.deepEqual(await searchCommentItems({ query: "" }), { items: [] });
});
