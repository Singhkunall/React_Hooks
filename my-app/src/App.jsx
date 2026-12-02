import React, { Component, Suspense, lazy, useMemo, useState } from 'react';
import './App.css';

// Ordered list of hooks matching the recommended learning path in README.md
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

// Dynamically discover every example App.jsx in ../hooks/
const exampleModules = import.meta.glob('../../hooks/*/example*/App.jsx');

// Simple ErrorBoundary so one example error doesn't break the playground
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
  const [selectedHook, setSelectedHook] = useState('useState');
  const [selectedExample, setSelectedExample] = useState('example1-basics');
  const [remountKey, setRemountKey] = useState(0);

  const activeHookMeta = HOOK_ORDER.find((h) => h.name === selectedHook);
  const modulePath = `../../hooks/${selectedHook}/${selectedExample}/App.jsx`;
  const displayPath = `hooks/${selectedHook}/${selectedExample}/App.jsx`;

  // Lazily load the selected example component
  const LazyExample = useMemo(() => {
    const loader = exampleModules[modulePath];
    if (!loader) return null;
    return lazy(loader);
  }, [modulePath]);

  const handleSelectHook = (hookName) => {
    setSelectedHook(hookName);
    setRemountKey((k) => k + 1);
  };

  const handleSelectExample = (exampleId) => {
    setSelectedExample(exampleId);
    setRemountKey((k) => k + 1);
  };

  return (
    <div className="playground">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">⚛️</span>
          <div>
            <h1>React Hooks</h1>
            <p>Interactive Playground</p>
          </div>
        </div>

        <nav className="hook-list" aria-label="React Hooks">
          {HOOK_ORDER.map((hook, index) => (
            <button
              key={hook.name}
              type="button"
              className={`hook-item ${selectedHook === hook.name ? 'active' : ''}`}
              onClick={() => handleSelectHook(hook.name)}
            >
              <span className="hook-num">{index + 1}</span>
              <span className="hook-info">
                <strong>{hook.name}</strong>
                <small>{hook.summary}</small>
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="stage">
        <header className="stage-header">
          <div>
            <div className="title-row">
              <h2>{selectedHook}</h2>
              {activeHookMeta && (
                <span className="badge">{activeHookMeta.level}</span>
              )}
            </div>
            <code className="file-path">{displayPath}</code>
          </div>

          <div className="controls">
            <div className="tabs" role="tablist" aria-label="Example level">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedExample === ex.id}
                  className={`tab ${selectedExample === ex.id ? 'active' : ''}`}
                  onClick={() => handleSelectExample(ex.id)}
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="reset-btn"
              onClick={() => setRemountKey((k) => k + 1)}
              title="Remount component to re-run initial effects"
            >
              ↻ Remount
            </button>
          </div>
        </header>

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
      </main>
    </div>
  );
}
