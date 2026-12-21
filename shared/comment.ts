import type { PluginAttachmentItem } from "@getpaseo/plugin";

/**
 * Comment, in the selection bar over a reply: the selected passage goes into that pane's composer as one of this plugin's
 * attachments, a chip like a file's. The user types the comment itself in the composer; Paseo sends the passages with it.
 */
export const COMMENT_SOURCE = "comments";

const TITLE_MAX = 60;

/** The attachment for `passage`, numbered `n` so the typed comment can point at one ("#2 is wrong"). */
export function commentItem(passage: string, { id, n }: { id: string; n: number }): PluginAttachmentItem {
  const text = passage.replace(/^\s*\n|\s+$/g, "").replace(/^[ \t]+(?=\S)/, "");
  const line = text.replace(/\s+/g, " ").trim();
  // Cut at a word boundary: a word the limit splits goes whole.
  const cut = line.slice(0, TITLE_MAX);
  const short = line.length > TITLE_MAX ? `${/\s/.test(line[TITLE_MAX]) ? cut : cut.replace(/\s+\S*$/, "")}…` : line;
  const quoted = text.split("\n").map((row) => (row.trim() ? `> ${row}` : ">")).join("\n");
  return {
    id,
    identifier: `#${n}`,
    title: `“${short}”`,
    url: `paseo://comment/${encodeURIComponent(id)}`,
    resourceType: "comment",
    text: `Commented text #${n}, quoted from an earlier reply in this chat. The user's message comments on it:\n${quoted}`,
  };
}

/** The next comment's number: one past the highest attached, so removing one never repeats a number. */
export function commentNumber(attachments: ReadonlyArray<{ sourceId: string; item: { identifier: string } }>) {
  const numbers = attachments.filter((a) => a.sourceId === COMMENT_SOURCE).map((a) => Number(a.item.identifier.slice(1)) || 0);
  return Math.max(0, ...numbers) + 1;
}
