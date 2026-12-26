"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import Markdown from "react-markdown";
import Prism from "prismjs";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-bicep";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-docker";
import "prismjs/components/prism-ini";
import "prismjs/components/prism-json";
import "prismjs/components/prism-powershell";

// React owns the code elements. Skip Prism's automatic DOM highlighting.
Prism.manual = true;

// Prism's shell grammars only recognize a subset of external commands.
for (const shell of ["bash", "powershell"]) {
  Prism.languages[shell].command = /^(?:openssl|dotnet|npm|npx)\b/m;
}

const labels = {
  bash: "Bash",
  bicep: "Bicep",
  csharp: "C#",
  dockerfile: "Dockerfile",
  ini: "INI",
  json: "JSON",
  powershell: "PowerShell",
};

function renderTokens(token, index) {
  if (typeof token === "string") return token;
  if (Array.isArray(token)) return token.map(renderTokens);
  return (
    <span key={index} className={"token " + token.type}>
      {renderTokens(token.content)}
    </span>
  );
}

function CodeBlock({ children }) {
  const { className, children: text = "" } = children.props;
  const language = className?.replace(/^language-/, "").toLowerCase() || "text";
  // Markdown adds a final newline, which can run a command on paste.
  const source = text.replace(/\n$/, "");
  const highlighted = useMemo(() => {
    const grammar = Prism.languages[language];
    return grammar && typeof grammar === "object"
      ? renderTokens(Prism.tokenize(source, grammar))
      : source;
  }, [source, language]);
  const [status, setStatus] = useState("Copy");
  const code = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      if (!code.current) return;
      setStatus("Copied");
    } catch {
      if (!code.current) return;
      window.getSelection()?.selectAllChildren(code.current);
      setStatus("Copy manually");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("Copy"), 2200);
  }

  return (
    <div className="snippet">
      <div className="snippet-bar">
        <span>
          {Object.hasOwn(labels, language) ? labels[language] : language}
        </span>
        <button type="button" onClick={copy} aria-live="polite">
          {status === "Copied" ? <Check /> : <Copy />}
          {status}
        </button>
      </div>
      <pre tabIndex={0}>
        <code ref={code} className={className}>
          {highlighted}
        </code>
      </pre>
    </div>
  );
}

export default function PostBody({ children }) {
  return <Markdown components={{ pre: CodeBlock }}>{children}</Markdown>;
}
