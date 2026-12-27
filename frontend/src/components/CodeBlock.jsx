import { useEffect, useRef, useState } from "react";

import {
  Copy,
  Check,
  Download,
  Maximize2,
  Minimize2,
  WrapText,
  Code2,
  Hash,
} from "lucide-react";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

import toast from "react-hot-toast";

import "../styles/CodeBlock.css";

const languages = {
  javascript: ["JavaScript", "js"],
  typescript: ["TypeScript", "ts"],
  jsx: ["React JSX", "jsx"],
  tsx: ["React TSX", "tsx"],
  python: ["Python", "py"],
  java: ["Java", "java"],
  cpp: ["C++", "cpp"],
  c: ["C", "c"],
  csharp: ["C#", "cs"],
  html: ["HTML", "html"],
  css: ["CSS", "css"],
  scss: ["SCSS", "scss"],
  sql: ["SQL", "sql"],
  json: ["JSON", "json"],
  bash: ["Bash", "sh"],
  powershell: ["PowerShell", "ps1"],
  php: ["PHP", "php"],
  go: ["Go", "go"],
  rust: ["Rust", "rs"],
  ruby: ["Ruby", "rb"],
  kotlin: ["Kotlin", "kt"],
  swift: ["Swift", "swift"],
  markdown: ["Markdown", "md"],
  yaml: ["YAML", "yaml"],
  xml: ["XML", "xml"],
  dart: ["Dart", "dart"],
  r: ["R", "r"],
  text: ["Plain Text", "txt"],
};

const aliases = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  "c++": "cpp",
  "c#": "csharp",
  cs: "csharp",
  shell: "bash",
  sh: "bash",
  zsh: "bash",
  ps1: "powershell",
  yml: "yaml",
  md: "markdown",
  rb: "ruby",
  txt: "text",
  plaintext: "text",
};

function CodeBlock({
  code = "",
  language = "text",
  streaming = false,
}) {
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const dialogRef = useRef(null);
  const timerRef = useRef(null);

  const rawLanguage = language.toLowerCase().trim();

  const normalizedLanguage =
    Object.hasOwn(aliases, rawLanguage)
      ? aliases[rawLanguage]
      : rawLanguage;

  const supported = Object.hasOwn(
    languages,
    normalizedLanguage
  );

  const [languageName, extension] = supported
    ? languages[normalizedLanguage]
    : [rawLanguage.slice(0, 30) || "Plain Text", "txt"];

  const highlightLanguage = supported
    ? normalizedLanguage
    : "text";

  const lineCount = code ? code.split("\n").length : 0;

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      toast.success("Code copied successfully");

      clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      toast.error("Unable to copy code");
    }
  };

  const downloadCode = () => {
    if (!code || streaming) return;

    const blob = new Blob([code], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `RishiAI-${Date.now()}.${extension}`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast.success("Download started");
  };

  const openFullscreen = () => {
    dialogRef.current?.showModal();
    setFullscreen(true);
  };

  const closeFullscreen = () => {
    dialogRef.current?.close();
    setFullscreen(false);
  };

  const renderEditor = (expanded = false) => (
    <section className="rishi-code-editor">
      <div className="rishi-code-toolbar">
        <div className="rishi-code-language">
          <div className="editor-traffic-lights">
            <span className="editor-red"></span>
            <span className="editor-yellow"></span>
            <span className="editor-green"></span>
          </div>

          <Code2 size={17} />

          <span>{languageName}</span>
        </div>

        <div className="rishi-code-actions">
          <button
            type="button"
            title="Toggle line numbers"
            aria-label="Toggle line numbers"
            aria-pressed={showNumbers}
            className={`editor-action ${
              showNumbers ? "editor-active" : ""
            }`}
            onClick={() => setShowNumbers(!showNumbers)}
          >
            <Hash size={16} />
          </button>

          <button
            type="button"
            title="Word wrap"
            aria-label="Word wrap"
            aria-pressed={wrapLines}
            className={`editor-action ${
              wrapLines ? "editor-active" : ""
            }`}
            onClick={() => setWrapLines(!wrapLines)}
          >
            <WrapText size={17} />
          </button>

          <button
            type="button"
            className="editor-action"
            title="Download code"
            aria-label="Download code"
            onClick={downloadCode}
            disabled={streaming || !code}
          >
            <Download size={17} />
          </button>

          <button
            type="button"
            className="editor-action"
            title={expanded ? "Exit fullscreen" : "Fullscreen"}
            aria-label={
              expanded ? "Exit fullscreen" : "Fullscreen"
            }
            onClick={
              expanded ? closeFullscreen : openFullscreen
            }
          >
            {expanded ? (
              <Minimize2 size={17} />
            ) : (
              <Maximize2 size={17} />
            )}
          </button>

          <div className="editor-divider"></div>

          <button
            type="button"
            className={`editor-copy-btn ${
              copied ? "editor-copied" : ""
            }`}
            onClick={copyCode}
            disabled={!code}
          >
            {copied ? (
              <Check size={16} />
            ) : (
              <Copy size={16} />
            )}

            <span>{copied ? "Copied!" : "Copy code"}</span>
          </button>
        </div>
      </div>

      <div className="rishi-code-body" tabIndex={0}>
        <SyntaxHighlighter
          language={highlightLanguage}
          style={vscDarkPlus}
          showLineNumbers={showNumbers}
          wrapLongLines={wrapLines}
          customStyle={{
            margin: 0,
            padding: "22px 20px",
            background: "#0d1117",
            fontSize: "14px",
            lineHeight: "1.8",
            borderRadius: 0,
            overflow: "visible",
            minWidth: "100%",
            width: wrapLines ? "100%" : "max-content",
            boxSizing: "border-box",
          }}
          codeTagProps={{
            style: {
              fontFamily:
                "'Cascadia Code', Consolas, monospace",
              whiteSpace: wrapLines ? "pre-wrap" : "pre",
              overflowWrap: wrapLines ? "anywhere" : "normal",
            },
          }}
          lineNumberStyle={{
            display: "inline-block",
            minWidth: "36px",
            paddingRight: "18px",
            textAlign: "right",
            color: "#637083",
            userSelect: "none",
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>

      <div className="rishi-code-footer">
        <div className="editor-footer-left">
          <span className="editor-status-dot"></span>

          {streaming ? "Generating code..." : "Rishi AI"}
        </div>

        <div className="editor-footer-right">
          <span>
            {lineCount} {lineCount === 1 ? "line" : "lines"}
          </span>

          <span>UTF-8</span>

          <span>.{extension}</span>
        </div>
      </div>
    </section>
  );

  return (
    <>
      {renderEditor()}

      <dialog
        ref={dialogRef}
        className="rishi-editor-dialog"
        aria-label={`${languageName} code fullscreen`}
        onClose={() => setFullscreen(false)}
      >
        {fullscreen && renderEditor(true)}
      </dialog>
    </>
  );
}

export default CodeBlock;