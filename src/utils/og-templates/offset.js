import satori from "satori";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { SITE } from "@/config";

// Satori reads static WOFF fonts. The UI uses Inter Variable in WOFF2.
const require = createRequire(import.meta.url);
const fonts = [400, 700].map(weight => ({
  name: "Inter",
  weight,
  style: "normal",
  data: readFileSync(
    require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`)
  ),
}));
const line = (children, style = {}) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

const png = path =>
  "data:image/png;base64," + readFileSync(path).toString("base64");

export default function renderOffsetCard(post) {
  const title = post?.data.title;
  const date = post?.data.pubDatetime.toLocaleDateString("en-US", {
    dateStyle: "medium",
    timeZone: SITE.timezone,
  });
  if (post?.data.cover) {
    return satori(
      line(
        [
          {
            type: "img",
            props: {
              src: png(`src/assets/writing/${post.data.cover.art}.png`),
              width: 1200,
              height: 480,
            },
          },
          line(title, {
            padding: "0 48px",
            height: 150,
            width: 1200,
            alignItems: "center",
            fontSize: title.length > 50 ? 44 : 52,
            letterSpacing: "-0.045em",
            fontWeight: 700,
            lineHeight: 1.04,
          }),
        ],
        {
          flexDirection: "column",
          background: "#161616",
          color: "#f7f7f3",
          fontFamily: "Inter",
        }
      ),
      { width: 1200, height: 630, fonts }
    );
  }
  const content = title
    ? [
        line(
          [
            "sv.",
            line("Writing", {
              fontSize: 31,
              letterSpacing: "-1px",
              fontWeight: 400,
            }),
          ],
          {
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 60,
            fontWeight: 700,
            letterSpacing: "-6px",
          }
        ),
        line(title, {
          fontSize: title.length > 105 ? 58 : title.length > 70 ? 66 : 80,
          letterSpacing: "-0.05em",
          fontWeight: 700,
          lineHeight: 1.04,
        }),
        line([line(post.data.author), line(date)], {
          fontSize: 27,
          letterSpacing: "-1px",
          justifyContent: "space-between",
          borderTop: "1px solid #ffffff66",
          paddingTop: 22,
        }),
      ]
    : [
        line("Software engineer and open-source maker.", {
          fontSize: 30,
          letterSpacing: "-1px",
        }),
        line(SITE.title, {
          fontSize: 173,
          letterSpacing: "-0.075em",
          maxWidth: 650,
          lineHeight: 0.91,
          fontWeight: 700,
        }),
        line(new URL(SITE.website).hostname, {
          fontSize: 30,
          letterSpacing: "-1px",
        }),
        {
          type: "img",
          props: {
            width: 520,
            height: 520,
            src: png("src/assets/offset.png"),
            style: { position: "absolute", bottom: 0, right: 25 },
          },
        },
      ];
  return satori(
    line(content, {
      flexDirection: "column",
      width: "100%",
      height: "100%",
      padding: "42px 64px 50px",
      justifyContent: "space-between",
      background: "#2338ed",
      fontFamily: "Inter",
      color: "white",
    }),
    { width: 1200, height: 630, fonts }
  );
}
