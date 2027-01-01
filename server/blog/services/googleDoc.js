import axios from "axios";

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

  const { data, headers } = await axios.get(
    `https://docs.google.com/document/d/${docId}/export`,
    {
      params: { format: "txt" },
      responseType: "text",
      // Keep the text exactly as Google sends it (axios would try JSON.parse).
      transformResponse: [(body) => body],
      timeout: 10000,
      maxContentLength: 5 * 1024 * 1024,
    }
  );

  const isText = (headers["content-type"] || "").startsWith("text/plain");
  // The export starts with a byte order mark, which browsers drop too.
  const text = typeof data === "string" ? data.replace(/^\uFEFF/, "") : "";

  if (!isText || !text.trim()) {
    throw new Error("Google Doc did not return any text");
  }

  return text;
};
