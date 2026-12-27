import { memo, useMemo } from "react";

import ReactMarkdown from "react-markdown";

import remarkGfm from "remark-gfm";

import CodeBlock from "./CodeBlock";

import "../styles/CodeBlock.css";

const remarkPlugins = [remarkGfm];

function MarkdownContent({
  content = "",
  streaming = false,
}) {
  const components = useMemo(
    () => ({
      pre({ node, children }) {
        const codeNode = node?.children?.[0];

        if (codeNode?.tagName !== "code") {
          return <pre>{children}</pre>;
        }

        const classes = codeNode.properties?.className || [];

        const languageClass = (
          Array.isArray(classes) ? classes : [classes]
        ).find((item) =>
          String(item).startsWith("language-")
        );

        const language = languageClass
          ? String(languageClass).replace("language-", "")
          : "text";

        const code = (codeNode.children || [])
          .map((child) => child.value || "")
          .join("")
          .replace(/\n$/, "");

        return (
          <CodeBlock
            code={code}
            language={language}
            streaming={streaming}
          />
        );
      },

      code({ children }) {
        return (
          <code className="rishi-inline-code">
            {children}
          </code>
        );
      },

      a({ href, children }) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="rishi-markdown-link"
          >
            {children}
          </a>
        );
      },

      table({ children }) {
        return (
          <div className="rishi-markdown-table-wrapper">
            <table className="rishi-markdown-table">
              {children}
            </table>
          </div>
        );
      },

      blockquote({ children }) {
        return (
          <blockquote className="rishi-markdown-quote">
            {children}
          </blockquote>
        );
      },

      img({ alt }) {
        return (
          <span className="rishi-image-reference">
            {alt || "Image reference"}
          </span>
        );
      },
    }),
    [streaming]
  );

  return (
    <div className="rishi-markdown-content">
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default memo(MarkdownContent);