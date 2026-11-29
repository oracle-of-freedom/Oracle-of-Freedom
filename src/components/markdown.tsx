import { Fragment, type ReactNode } from "react";

function inline(text: string) {
  const nodes: ReactNode[] = [];
  const pattern = /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > last) nodes.push(<Fragment key={`t-${index++}`}>{text.slice(last, start)}</Fragment>);
    if (token.startsWith("![") && token.endsWith(")")) {
      const parts = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
      if (parts) {
        nodes.push(<img key={`i-${index++}`} src={parts[2]} alt={parts[1]} className="mt-3 mb-3 h-auto w-full rounded-2xl" />);
      } else {
        nodes.push(<Fragment key={`t-${index++}`}>{token}</Fragment>);
      }
    } else if (token.startsWith("[") && token.endsWith(")")) {
      const parts = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (parts) {
        nodes.push(
          <a key={`a-${index++}`} href={parts[2]} className="text-terracotta-ink underline underline-offset-4">
            {parts[1]}
          </a>,
        );
      } else {
        nodes.push(<Fragment key={`t-${index++}`}>{token}</Fragment>);
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={`b-${index++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(<em key={`e-${index++}`}>{token.slice(1, -1)}</em>);
    } else {
      nodes.push(<Fragment key={`t-${index++}`}>{token}</Fragment>);
    }
    last = start + token.length;
  }
  if (last < text.length) nodes.push(<Fragment key={`t-${index++}`}>{text.slice(last)}</Fragment>);
  return nodes;
}

export function Markdown({ text }: { text: string }) {
  const source = text.trim();
  if (!source) return <div className="space-y-5" />;
  const blocks = source.split(/\n\n+/);
  const nodes: ReactNode[] = [];
  let list: string[] = [];

  function flush(key: string) {
    if (!list.length) return;
    nodes.push(
      <ul key={key} className="list-disc space-y-2 pl-5 text-ink/85">
        {list.map((item) => (
          <li key={item}>{inline(item)}</li>
        ))}
      </ul>,
    );
    list = [];
  }

  blocks.forEach((block, index) => {
    const lines = block.split("\n");
    if (lines.every((line) => line.startsWith("- "))) {
      list.push(...lines.map((line) => line.slice(2)));
      flush(`list-${index}`);
      return;
    }
    flush(`before-${index}`);
    if (block.startsWith("## ")) {
      nodes.push(
        <h2 key={index} className="mt-10 font-serif text-3xl text-ink md:text-4xl">
          {block.slice(3)}
        </h2>,
      );
      return;
    }
    nodes.push(
      <p key={index} className="text-ink/85">
        {inline(block)}
      </p>,
    );
  });

  return <div className="space-y-5">{nodes}</div>;
}
