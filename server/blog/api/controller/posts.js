import Post from "../../models/post";
import { fetchDocText } from "../../services/googleDoc";

const SYNC_INTERVAL_MS = 10 * 1000;
const lastSync = new Map();

const getLanguage = (req) =>
  req.headers["accept-language"] === "fa" ? "fa" : "en";

const getFieldsByLanguage = (selectedLang) => {
  return {
    _id: 1,
    postDate: 1,
    headerImage: 1,
    title: `$title.${selectedLang}`,
    subtitle: `$subtitle.${selectedLang}`,
    comments: 1,
    content: `$content.${selectedLang}`,
    mediaDescription: `$mediaDescription.${selectedLang}`,
    postscripts: `$postscripts.${selectedLang}`,
    link: `$link.${selectedLang}`,
  };
};

export const post_list = function (req, res, next) {
  // Only the category filter comes from the request. Anything else, such as
  // ?visible=false, is ignored.
  const filter = { visible: true };
  if (typeof req.query.categories === "string") {
    filter.categories = req.query.categories;
  }

  Post.find(filter)
    .select(getFieldsByLanguage(getLanguage(req)))
    .then((posts) => res.send(posts))
    .catch((err) => next(err));
};

export const post_details = function (req, res, next) {
  Post.findOne({ _id: req.params.id, visible: true })
    .select(getFieldsByLanguage(getLanguage(req)))
    .then((post) => (post ? res.send(post) : res.sendStatus(404)))
    .catch((err) => next(err));
};

// Saves the current text of the post's Google Doc. The text always comes from
// Google, never from the request.
const syncContent = async (post, lang) => {
  const key = `${post._id}:${lang}`;
  if (Date.now() - (lastSync.get(key) || 0) < SYNC_INTERVAL_MS) return;
  lastSync.set(key, Date.now());

  const text = await fetchDocText(post.link[lang]);
  if (text !== post.content[lang]) {
    await Post.updateOne(
      { _id: post._id },
      { $set: { [`content.${lang}`]: text } }
    );
  }
};

const isCaptchaValid = async (token) => {
  const response = await fetch(
    "https://www.google.com/recaptcha/api/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.CAPTCHA_SECRET_KEY,
        response: String(token),
      }),
    }
  );
  return (await response.json()).success === true;
};

export const post_update = async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, visible: true });
    if (!post) return res.sendStatus(404);

    const { comment, content, token } = req.body || {};

    if (comment) {
      if (!(await isCaptchaValid(token))) {
        return res.status(400).send({ error: "Captcha is not valid" });
      }

      post.comments.push({
        name: comment.name,
        comment: comment.comment,
        lang: comment.lang === "fa" ? "fa" : "en",
        commentDate: new Date(),
        approved: true,
      });
      await post.save();
    } else if (content) {
      // The blog sends this when it sees that the Google Doc has changed. It is
      // only a signal to sync: the text in the request is ignored.
      await syncContent(post, getLanguage(req));
    }

    res.send({ _id: post._id, comments: post.comments });
  } catch (e) {
    console.error(e.message);
    res.status(500).send({ error: "Could not update the post" });
  }
};
