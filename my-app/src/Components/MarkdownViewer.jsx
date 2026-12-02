import React, { useEffect, useId, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import mermaid from 'mermaid';

// Initialize Mermaid once with clean beginner-friendly theme
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
});

function MermaidBlock({ chart }) {
  const uniqueId = useId().replace(/:/g, '_');
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      try {
        const { svg: renderedSvg } = await mermaid.render(`mermaid_${uniqueId}`, chart);
        if (!cancelled) {
          setSvg(renderedSvg);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Could not render diagram');
        }
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, uniqueId]);

  if (error) {
    return (
      <div className="mermaid-fallback">
        <div className="mermaid-label">Diagram</div>
        <pre><code>{chart}</code></pre>
      </div>
    );
  }

  if (!svg) {
    return <div className="mermaid-loading">Rendering diagram...</div>;
  }

  return (
    <div
      className="mermaid-container"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

// Strip the GitHub-only Prev/Next nav block so the web app UI stays clean
function cleanMarkdown(raw) {
  if (!raw) return '';
  return raw
    .replace(/<!-- HOOK_NAV -->[\s\S]*?(?:\n---\n|\n*$)/g, '')
    .replace(/^\s*---\s*\n+/, '')
    .replace(/\n+\s*---\s*$/, '')
    .trim();
}

export default function MarkdownViewer({ content, onNavigate }) {
  const cleaned = cleanMarkdown(content);

  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const lang = match ? match[1] : '';
            const text = String(children).replace(/\n$/, '');

            if (lang === 'mermaid') {
              return <MermaidBlock chart={text} />;
            }

            const isBlock = Boolean(className) || text.includes('\n');
            if (!isBlock) {
              return (
                <code className="inline-code" {...props}>
                  {children}
                </code>
              );
            }

            return (
              <div className="code-block-wrap">
                {lang && <span className="code-lang">{lang}</span>}
                <pre className="code-block">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            );
          },
          a({ href = '', children, ...props }) {
            // Handle internal markdown navigation inside the web app
            const isInternalMd =
              href.endsWith('.md') ||
              href.includes('/README.md') ||
              href.includes('CHEATSHEET.md');

            if (isInternalMd && onNavigate) {
              return (
                <a
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }}
                  {...props}
                >
                  {children}
                </a>
              );
            }

            return (
              <a href={href} target="_blank" rel="noreferrer" {...props}>
                {children}
              </a>
            );
          },
        }}
      >
        {cleaned}
      </ReactMarkdown>
    </div>
  );
}
