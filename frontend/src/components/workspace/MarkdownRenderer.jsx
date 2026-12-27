import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

/**
 * Safe React Markdown renderer for Loomis AI responses.
 * Supports headings, paragraphs, bold, inline code, fenced code blocks,
 * and ordered / unordered lists without dangerouslySetInnerHTML.
 */

function renderInline(text, keyPrefix) {
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let i = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push(<strong key={`${keyPrefix}-b-${i++}`}>{raw.slice(2, -2)}</strong>);
    } else if (raw.startsWith("`") && raw.endsWith("`")) {
      tokens.push(
        <code key={`${keyPrefix}-c-${i++}`} className="lm-md-inline-code">
          {raw.slice(1, -1)}
        </code>
      );
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="lm-md-codeblock">
      <div className="lm-md-codeblock__head">
        <span>{language || "code"}</span>
        <button
          type="button"
          className="lm-btn lm-btn--ghost lm-btn--sm"
          onClick={handleCopy}
          aria-label="Copy code"
        >
          {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function MarkdownRenderer({ content = "" }) {
  const blocks = [];
  const fenceSplit = String(content).split(/```/);

  fenceSplit.forEach((segment, segIdx) => {
    if (segIdx % 2 === 1) {
      const firstNewline = segment.indexOf("\n");
      const lang = firstNewline >= 0 ? segment.slice(0, firstNewline).trim() : "";
      const code = firstNewline >= 0 ? segment.slice(firstNewline + 1).replace(/\n$/, "") : segment;
      blocks.push(<CodeBlock key={`code-${segIdx}`} language={lang} code={code} />);
      return;
    }

    const lines = segment.split("\n");
    let listItems = [];
    let listType = null;

    const flushList = (key) => {
      if (listItems.length === 0) return;
      const Tag = listType === "ol" ? "ol" : "ul";
      blocks.push(
        <Tag key={`list-${segIdx}-${key}`}>
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item, `${segIdx}-${key}-${idx}`)}</li>
          ))}
        </Tag>
      );
      listItems = [];
      listType = null;
    };

    lines.forEach((rawLine, lineIdx) => {
      const line = rawLine.trim();
      if (!line) {
        flushList(lineIdx);
        return;
      }

      if (line.startsWith("### ")) {
        flushList(lineIdx);
        blocks.push(<h4 key={`h4-${segIdx}-${lineIdx}`}>{renderInline(line.slice(4), `h4-${lineIdx}`)}</h4>);
      } else if (line.startsWith("## ")) {
        flushList(lineIdx);
        blocks.push(<h3 key={`h3-${segIdx}-${lineIdx}`}>{renderInline(line.slice(3), `h3-${lineIdx}`)}</h3>);
      } else if (/^[-*]\s+/.test(line)) {
        if (listType && listType !== "ul") flushList(lineIdx);
        listType = "ul";
        listItems.push(line.replace(/^[-*]\s+/, ""));
      } else if (/^\d+\.\s+/.test(line)) {
        if (listType && listType !== "ol") flushList(lineIdx);
        listType = "ol";
        listItems.push(line.replace(/^\d+\.\s+/, ""));
      } else {
        flushList(lineIdx);
        blocks.push(<p key={`p-${segIdx}-${lineIdx}`}>{renderInline(line, `p-${segIdx}-${lineIdx}`)}</p>);
      }
    });

    flushList("end");
  });

  return <div className="lm-md">{blocks}</div>;
}
