import fetch from "node-fetch";
import * as cheerio from "cheerio";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(200).end();
  }

  const target = req.query.url;
  if (!target) return res.status(400).send("Missing url parameter");

  try {
    const response = await fetch(target);
    let html = await response.text();

    const urlObj = new URL(target);
    const baseUrl = `${urlObj.protocol}//${urlObj.host}`;

    const $ = cheerio.load(html);

    const attrs = ["src", "href", "action", "poster"];
    $("*").each((_, el) => {
      attrs.forEach(attr => {
        const val = $(el).attr(attr);
        if (val && val.startsWith("/")) {
          $(el).attr(attr, baseUrl + val);
        }
      });

      const style = $(el).attr("style");
      if (style && style.includes("url(")) {
        $(el).attr("style", style.replace(/url\(['"]?\/(.*?)['"]?\)/g, `url(${baseUrl}/$1)`));
      }
    });

    $("style").each((_, el) => {
      const styleText = $(el).html();
      if (styleText.includes("url(")) {
        $(el).html(styleText.replace(/url\(['"]?\/(.*?)['"]?\)/g, `url(${baseUrl}/$1)`));
      }
    });

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    res.setHeader("Content-Type", "text/html; charset=utf-8");

    res.status(200).send($.html());
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching remote page");
  }
}