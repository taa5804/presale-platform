module.exports = (req, res) => {
  res.statusCode = 410;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.end("410 Gone - legacy presale sitemap permanently removed");
};
