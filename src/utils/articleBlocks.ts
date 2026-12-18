import type { Root, Element } from "hast";
import { SKIP, visit } from "unist-util-visit";

// Wrap the original nodes so tables keep their semantics and code stays
// readable and scrollable even before the browser enhancements load.
export default function articleBlocks() {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (!parent || index === undefined) return;
      if (node.tagName === "table") {
        parent.children[index] = {
          type: "element",
          tagName: "div",
          properties: {
            className: ["table-wrap"],
            tabIndex: 0,
            role: "region",
            ariaLabel: "Table",
          },
          children: [node],
        };
        return SKIP;
      }
      if (node.tagName !== "pre") return;
      const code = node.children[0];
      if (code?.type !== "element" || code.tagName !== "code") return;
      const mermaid = String(code.properties.className)
        .split(/[ ,]/)
        .includes("language-mermaid");
      const language = mermaid
        ? "mermaid"
        : String(node.properties.dataLanguage || "plaintext");
      const bar: Element = {
        type: "element",
        tagName: "div",
        properties: { className: ["code-bar"], dataPagefindIgnore: true },
        children: [
          {
            type: "element",
            tagName: "span",
            properties: {},
            children: [
              {
                type: "text",
                value: language === "plaintext" ? "text" : language,
              },
            ],
          },
        ],
      };
      node.properties.tabIndex = 0;
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: {
          className: ["code-block"],
          dataLanguage: language,
          dataResponsive:
            mermaid && code.data?.meta === "responsive" ? "true" : undefined,
        },
        children: [bar, node],
      };
      return SKIP;
    });
  };
}
