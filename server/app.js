import express from "express";
import cors from "cors";
import portfolioRouter from "./portfolio/portfolioRouter";
import blogRouter from "./blog/blogRouter";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));

// Requests from the blog arrive on blog.api.hosseintorabi.com. The /blog-api
// path reaches the same routes on addresses without that subdomain, such as
// localhost and the workers.dev address.
app.use("/blog-api", blogRouter);
app.use((req, res, next) =>
  req.hostname.startsWith("blog.api.") ? blogRouter(req, res, next) : next()
);
app.use("/api", portfolioRouter);

export default app;
