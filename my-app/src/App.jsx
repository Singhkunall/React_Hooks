import React, { Component, Suspense, lazy, useEffect, useMemo, useState } from 'react';
import MarkdownViewer from './Components/MarkdownViewer';
import CodeBlock from './Components/CodeBlock';
import './App.css';

// Ordered list of hooks matching the recommended learning path
const HOOK_ORDER = [
  { name: 'useState', level: 'Beginner', summary: 'Store and update values' },
  { name: 'useEffect', level: 'Beginner', summary: 'Run side effects & fetch data' },
  { name: 'useRef', level: 'Intermediate', summary: 'DOM access & mutable refs' },
  { name: 'useContext', level: 'Intermediate', summary: 'Share data without prop drilling' },
  { name: 'useReducer', level: 'Intermediate', summary: 'Manage complex state logic' },
  { name: 'useMemo', level: 'Advanced', summary: 'Cache expensive calculations' },
  { name: 'useCallback', level: 'Advanced', summary: 'Cache function references' },
  { name: 'useLayoutEffect', level: 'Advanced', summary: 'Measure DOM before paint' },
  { name: 'useImperativeHandle', level: 'Expert', summary: 'Customize exposed ref methods' },
  { name: 'useId', level: 'Beginner', summary: 'Generate unique accessible IDs' },
  { name: 'useTransition', level: 'Advanced', summary: 'Non-blocking UI updates' },
  { name: 'useDeferredValue', level: 'Advanced', summary: 'Defer heavy re-renders' },
];

const EXAMPLES = [
  { id: 'example1-basics', label: '1. Basics' },
  { id: 'example2-realworld', label: '2. Real World' },
  { id: 'example3-advanced', label: '3. Advanced' },
];

const STORAGE_KEY = 'react-hooks-learned-v1';
const THEME_KEY = 'react-hooks-theme-v1';

// Load all runnable example components lazily
const exampleModules = import.meta.glob('../../hooks/*/example*/App.jsx');

// Load raw source code of every example
const exampleSources = import.meta.glob('../../hooks/*/example*/App.jsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Load all hook READMEs, hook cheatsheets, and root docs
const hookReadmes = import.meta.glob('../../hooks/*/README.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const hookCheatsheets = import.meta.glob('../../hooks/*/cheatsheet.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const rootDocs = import.meta.glob('../../{README,CHEATSHEET}.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

class ExampleErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="error-box">
          <h3>Something went wrong in this example</h3>
          <pre>{this.state.error.message}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState('useState');
  const [activeTab, setActiveTab] = useState('guide');
  const [selectedExample, setSelectedExample] = useState('example1-basics');
  const [showSource, setShowSource] = useState(false);
  const [remountKey, setRemountKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  const [learnedHooks, setLearnedHooks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(learnedHooks));
    } catch {
      // Ignore storage errors
    }
  }, [learnedHooks]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const isDark = theme === 'dark';
  const isHookPage = HOOK_ORDER.some((h) => h.name === activePage);
  const hookIndex = HOOK_ORDER.findIndex((h) => h.name === activePage);
  const activeHookMeta = hookIndex >= 0 ? HOOK_ORDER[hookIndex] : null;
  const prevHook = hookIndex > 0 ? HOOK_ORDER[hookIndex - 1].name : null;
  const nextHook =
    hookIndex >= 0 && hookIndex < HOOK_ORDER.length - 1
      ? HOOK_ORDER[hookIndex + 1].name
      : null;

  const filteredHooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return HOOK_ORDER;
    return HOOK_ORDER.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.summary.toLowerCase().includes(q) ||
        h.level.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const modulePath = `../../hooks/${activePage}/${selectedExample}/App.jsx`;
  const displayPath = `hooks/${activePage}/${selectedExample}/App.jsx`;
  const rawSource = exampleSources[modulePath] || '';

  const LazyExample = useMemo(() => {
    if (!isHookPage) return null;
    const loader = exampleModules[modulePath];
    if (!loader) return null;
    return lazy(loader);
  }, [isHookPage, modulePath]);

  const toggleLearned = (hookName) => {
    setLearnedHooks((prev) =>
      prev.includes(hookName)
        ? prev.filter((h) => h !== hookName)
        : [...prev, hookName]
    );
  };

  const selectHook = (hookName, tab = activeTab) => {
    setActivePage(hookName);
    setActiveTab(tab);
    setRemountKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkdownNavigate = (href) => {
    if (href.includes('CHEATSHEET.md')) {
      setActivePage('cheatsheet');
      return;
    }
    if (href.endsWith('cheatsheet.md') && isHookPage) {
      setActiveTab('cheatsheet');
      return;
    }
    const matchedHook = HOOK_ORDER.find(
      (h) => href.includes(`/${h.name}/`) || href.includes(`${h.name}/README.md`)
    );
    if (matchedHook) {
      selectHook(matchedHook.name, 'guide');
      return;
    }
    if (href.endsWith('README.md')) {
      setActivePage('overview');
    }
  };

  const progressPct = Math.round((learnedHooks.length / HOOK_ORDER.length) * 100);

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-left">
            <div className="brand-logo">⚛️</div>
            <div>
              <h1>React Hooks</h1>
              <p>Interactive Studio</p>
            </div>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
          >
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>

        <div className="progress-card">
          <div className="progress-row">
            <span>Mastery Progress</span>
            <strong>
              {learnedHooks.length} / {HOOK_ORDER.length} ({progressPct}%)
            </strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="nav-section">
          <button
            type="button"
            className={`nav-pill ${activePage === 'overview' ? 'active' : ''}`}
            onClick={() => setActivePage('overview')}
          >
            <span>🏠</span>
            <span>Home &amp; Roadmap</span>
          </button>
          <button
            type="button"
            className={`nav-pill ${activePage === 'cheatsheet' ? 'active' : ''}`}
            onClick={() => setActivePage('cheatsheet')}
          >
            <span>⚡</span>
            <span>Master Cheatsheet</span>
          </button>
        </div>

        <div className="search-wrap">
          <input
            type="search"
            className="search-input"
            placeholder="🔍 Search hooks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search hooks"
          />
        </div>

        <div className="sidebar-label">HOOKS CURRICULUM</div>
        <nav className="hook-list" aria-label="React Hooks">
          {filteredHooks.map((hook) => {
            const globalIndex = HOOK_ORDER.findIndex((h) => h.name === hook.name);
            const isLearned = learnedHooks.includes(hook.name);
            const isActive = activePage === hook.name;
            return (
              <div
                key={hook.name}
                className={`hook-row ${isActive ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="hook-select-btn"
                  onClick={() => selectHook(hook.name)}
                >
                  <span className="hook-num">{globalIndex + 1}</span>
                  <span className="hook-info">
                    <strong>{hook.name}</strong>
                    <small>{hook.summary}</small>
                  </span>
                </button>
                <button
                  type="button"
                  className={`check-btn ${isLearned ? 'checked' : ''}`}
                  onClick={() => toggleLearned(hook.name)}
                  title={isLearned ? 'Mark as not learned' : 'Mark as learned'}
                  aria-label={`Toggle ${hook.name} learned`}
                >
                  {isLearned ? '✓' : ''}
                </button>
              </div>
            );
          })}
          {filteredHooks.length === 0 && (
            <div className="empty-search">No hooks match &ldquo;{searchQuery}&rdquo;</div>
          )}
        </nav>
      </aside>

      <main className="stage">
        {activePage === 'overview' && (
          <div className="doc-card">
            <MarkdownViewer
              content={rootDocs['../../README.md'] || '# React Hooks'}
              onNavigate={handleMarkdownNavigate}
              isDark={isDark}
            />
          </div>
        )}

        {activePage === 'cheatsheet' && (
          <div className="doc-card">
            <MarkdownViewer
              content={rootDocs['../../CHEATSHEET.md'] || '# Master Cheatsheet'}
              onNavigate={handleMarkdownNavigate}
              isDark={isDark}
            />
          </div>
        )}

        {isHookPage && activeHookMeta && (
          <>
            <header className="stage-header">
              <div className="header-left">
                <div className="title-row">
                  <h2>{activePage}</h2>
                  <span className={`badge badge-${activeHookMeta.level.toLowerCase()}`}>
                    {activeHookMeta.level}
                  </span>
                </div>
                <p className="hook-subtitle">{activeHookMeta.summary}</p>
              </div>

              <div className="header-actions">
                <div className="main-tabs" role="tablist" aria-label="Hook view">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'guide'}
                    className={`main-tab ${activeTab === 'guide' ? 'active' : ''}`}
                    onClick={() => setActiveTab('guide')}
                  >
                    📖 Guide
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'cheatsheet'}
                    className={`main-tab ${activeTab === 'cheatsheet' ? 'active' : ''}`}
                    onClick={() => setActiveTab('cheatsheet')}
                  >
                    📄 Cheatsheet
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'playground'}
                    className={`main-tab ${activeTab === 'playground' ? 'active' : ''}`}
                    onClick={() => setActiveTab('playground')}
                  >
                    🎮 Live Playground
                  </button>
                </div>

                <button
                  type="button"
                  className={`learned-btn ${learnedHooks.includes(activePage) ? 'learned' : ''}`}
                  onClick={() => toggleLearned(activePage)}
                >
                  {learnedHooks.includes(activePage) ? '✓ Learned' : 'Mark Learned'}
                </button>
              </div>
            </header>

            {activeTab === 'guide' && (
              <div className="doc-card">
                <MarkdownViewer
                  content={hookReadmes[`../../hooks/${activePage}/README.md`] || ''}
                  onNavigate={handleMarkdownNavigate}
                  isDark={isDark}
                />
                <div className="footer-nav">
                  {prevHook ? (
                    <button
                      type="button"
                      className="nav-btn"
                      onClick={() => selectHook(prevHook, 'guide')}
                    >
                      ⬅️ {prevHook}
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    className="nav-btn primary"
                    onClick={() => setActiveTab('playground')}
                  >
                    🎮 Try {activePage} in Live Playground
                  </button>
                  {nextHook ? (
                    <button
                      type="button"
                      className="nav-btn"
                      onClick={() => selectHook(nextHook, 'guide')}
                    >
                      {nextHook} ➡️
                    </button>
                  ) : (
                    <span />
                  )}
                </div>
              </div>
            )}

            {activeTab === 'cheatsheet' && (
              <div className="doc-card">
                <MarkdownViewer
                  content={hookCheatsheets[`../../hooks/${activePage}/cheatsheet.md`] || ''}
                  onNavigate={handleMarkdownNavigate}
                  isDark={isDark}
                />
              </div>
            )}

            {activeTab === 'playground' && (
              <div className="playground-wrap">
                <div className="playground-bar">
                  <div className="controls">
                    <div className="tabs" role="tablist" aria-label="Example level">
                      {EXAMPLES.map((ex) => (
                        <button
                          key={ex.id}
                          type="button"
                          role="tab"
                          aria-selected={selectedExample === ex.id}
                          className={`tab ${selectedExample === ex.id ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedExample(ex.id);
                            setRemountKey((k) => k + 1);
                          }}
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                    <code className="file-path">{displayPath}</code>
                  </div>

                  <div className="controls">
                    <button
                      type="button"
                      className={`reset-btn ${showSource ? 'active-toggle' : ''}`}
                      onClick={() => setShowSource((s) => !s)}
                    >
                      {showSource ? '🙈 Hide Code' : '👁️ View Code'}
                    </button>
                    <button
                      type="button"
                      className="reset-btn"
                      onClick={() => setRemountKey((k) => k + 1)}
                      title="Remount component to re-run initial effects"
                    >
                      ↻ Remount
                    </button>
                  </div>
                </div>

                {showSource && (
                  <CodeBlock code={rawSource} language="jsx" title={displayPath} />
                )}

                <section className="preview-card">
                  <ExampleErrorBoundary resetKey={`${modulePath}-${remountKey}`}>
                    <Suspense fallback={<div className="loading">Loading example...</div>}>
                      {LazyExample ? (
                        <LazyExample key={`${modulePath}-${remountKey}`} />
                      ) : (
                        <div className="error-box">
                          Could not find <code>{displayPath}</code>
                        </div>
                      )}
                    </Suspense>
                  </ExampleErrorBoundary>
                </section>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
