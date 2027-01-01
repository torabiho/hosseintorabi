// Values come from wrangler.jsonc (vars) and from secrets set in Cloudflare.
// For local development, put them in .dev.vars (see .dev.vars.example).
export const dbConnectionInfo = {
  dbUrl: process.env.MONGODB_URL,
  dbs: {
    blog: process.env.BLOG_DB,
    portfolio: process.env.PORTFOLIO_DB,
  },
};

export const emailInfo = {
  sender: process.env.EMAIL_SENDER,
  recipient: process.env.EMAIL_RECIPIENT,
};
