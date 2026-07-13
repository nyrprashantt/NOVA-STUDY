import React from "react";
import { Check, Copy } from "lucide-react";

interface MarkdownRendererProps {
  text: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ text }) => {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const copyToClipboard = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  if (!text) return null;

  // Split text by code blocks
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-4 text-slate-800 leading-relaxed dark:text-slate-300">
      {parts.map((part, index) => {
        // If it's a code block
        if (part.startsWith("```") && part.endsWith("```")) {
          const lines = part.slice(3, -3).trim().split("\n");
          // Check if first line is a language tag
          const possibleLang = lines[0].toLowerCase();
          const hasLang = ["javascript", "typescript", "html", "css", "python", "json", "math", "equations", "formula", "science"].includes(possibleLang);
          const lang = hasLang ? lines[0] : "";
          const codeContent = hasLang ? lines.slice(1).join("\n") : lines.join("\n");

          return (
            <div key={index} className="relative my-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-xs dark:border-slate-800">
              <div className="flex items-center justify-between bg-slate-800 px-4 py-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                <span>{lang || "Formula / Code"}</span>
                <button
                  onClick={() => copyToClipboard(codeContent, index)}
                  className="flex items-center space-x-1 hover:text-white"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 text-xs font-mono text-emerald-400 leading-relaxed">
                <code>{codeContent}</code>
              </pre>
            </div>
          );
        }

        // Otherwise, process normal markdown lines (headings, lists, bold text)
        const lines = part.split("\n");
        return (
          <div key={index} className="space-y-2">
            {lines.map((line, lineIdx) => {
              const trimmedLine = line.trim();

              if (!trimmedLine) {
                return <div key={lineIdx} className="h-2" />;
              }

              // Headings
              if (trimmedLine.startsWith("### ")) {
                return (
                  <h4 key={lineIdx} className="text-sm font-bold text-slate-900 mt-4 first:mt-0 dark:text-white">
                    {trimmedLine.slice(4)}
                  </h4>
                );
              }
              if (trimmedLine.startsWith("## ")) {
                return (
                  <h3 key={lineIdx} className="text-base font-bold text-slate-950 mt-5 first:mt-0 dark:text-white border-b border-slate-100 pb-1 dark:border-slate-800">
                    {trimmedLine.slice(3)}
                  </h3>
                );
              }
              if (trimmedLine.startsWith("# ")) {
                return (
                  <h2 key={lineIdx} className="text-lg font-extrabold text-slate-950 mt-6 first:mt-0 dark:text-white">
                    {trimmedLine.slice(2)}
                  </h2>
                );
              }

              // Bullet list items
              if (trimmedLine.startsWith("* ") || trimmedLine.startsWith("- ") || trimmedLine.startsWith("• ")) {
                const itemContent = trimmedLine.slice(2);
                return (
                  <ul key={lineIdx} className="list-disc pl-5 my-1.5 space-y-1">
                    <li className="text-xs md:text-sm text-slate-700 dark:text-slate-300">
                      {parseInlineFormatting(itemContent)}
                    </li>
                  </ul>
                );
              }

              // Numbered list items
              const numListMatch = trimmedLine.match(/^(\d+)\.\s(.*)/);
              if (numListMatch) {
                const num = numListMatch[1];
                const itemContent = numListMatch[2];
                return (
                  <ol key={lineIdx} className="list-decimal pl-5 my-1.5 space-y-1">
                    <li className="text-xs md:text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-blue-600 dark:text-blue-400 mr-1">{num}.</span>
                      {parseInlineFormatting(itemContent)}
                    </li>
                  </ol>
                );
              }

              // Default paragraph line with inline parsing
              return (
                <p key={lineIdx} className="text-xs md:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {parseInlineFormatting(trimmedLine)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// Simple inline formatting parser (supports bold **, and `code`)
function parseInlineFormatting(text: string) {
  if (!text) return "";

  // Split by bold (**bold**)
  const parts = text.split(/(\*\*.*?\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      const boldText = part.slice(2, -2);
      
      // Check for inline code inside bold text
      return (
        <strong key={index} className="font-bold text-slate-950 dark:text-white">
          {parseInlineCode(boldText)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{parseInlineCode(part)}</React.Fragment>;
  });
}

function parseInlineCode(text: string) {
  const parts = text.split(/(`.*?`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={index} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-pink-600 dark:bg-slate-800 dark:text-pink-400">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
