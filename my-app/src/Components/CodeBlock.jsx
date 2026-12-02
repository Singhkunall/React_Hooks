import React, { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';

export default function CodeBlock({ code = '', language = 'jsx', title = '' }) {
  const [copied, setCopied] = useState(false);

  const normalizedLang = (language || 'jsx').toLowerCase();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  return (
    <div className="code-card">
      <div className="code-card-header">
        <div className="code-card-meta">
          <span className="code-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="code-card-title">
            {title || normalizedLang.toUpperCase()}
          </span>
        </div>
        <button
          type="button"
          className={`copy-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>

      <Highlight theme={themes.nightOwl} code={code.trimEnd()} language={normalizedLang}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} code-pre`}
            style={{ ...style, margin: 0, background: 'transparent' }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })} className="code-line">
                <span className="line-num">{i + 1}</span>
                <span className="line-content">
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </span>
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
