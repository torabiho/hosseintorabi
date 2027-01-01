import { env } from "cloudflare:workers";
import { emailInfo } from "../../../../config";

const MAX_MESSAGE_LENGTH = 10000;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

// One line of plain text, so a visitor can't add email headers.
const toLine = (value, max) =>
  String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export const send_email = async function (req, res) {
  const fields = req.body || {};
  const name = toLine(fields.name, 100);
  const email = toLine(fields.email, 254);
  const subject = toLine(fields.subject, 200);
  const message = String(fields.message ?? "").slice(0, MAX_MESSAGE_LENGTH);

  if (!name || !message.trim() || !EMAIL.test(email)) {
    return res.status(400).send({ error: "Name, email and message are required" });
  }

  try {
    await env.EMAIL.send({
      from: { email: emailInfo.sender, name: "hosseintorabi.com" },
      to: emailInfo.recipient,
      replyTo: email,
      subject: subject || `Message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    res.send("Email sent Successfully");
  } catch (error) {
    console.error("Email error:", error.code, error.message);
    res.status(502).send({ error: "Message was not sent" });
  }
};
