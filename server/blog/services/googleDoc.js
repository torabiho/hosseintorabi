const DOC_ID = /^[A-Za-z0-9_-]{20,}$/;

/**
 * Returns the plain text of a Google Doc that is shared by link.
 * Throws instead of returning anything that isn't the document's text (for
 * example Google's sign-in page), so a bad response never replaces a post.
 */
export const fetchDocText = async (docId) => {
  if (!DOC_ID.test(docId || "")) {
    throw new Error("Post has no valid Google Doc id");
  }

  const response = await fetch(
    `https://docs.google.com/document/d/${docId}/export?format=txt`,
    { signal: AbortSignal.timeout(10000) }
  );
  const type = response.headers.get("content-type") || "";
  // text() drops the byte order mark at the start, as browsers do.
  const text = await response.text();

  if (!response.ok || !type.startsWith("text/plain") || !text.trim()) {
    throw new Error(`Google Doc did not return any text (${response.status})`);
  }

  return text;
};
