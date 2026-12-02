# ⚡ React Hooks Master Cheatsheet

> A quick, side-by-side reference when you're thinking: **"Wait, which hook should I use here?"**

[🏠 Back to Main Guide](./README.md)

---

## 🧭 "Which Hook Should I Use?" Flowchart

```mermaid
flowchart TD
    Start["🤔 What do you need to do?"] --> Q1{"Need to remember a value<br/>and re-render when it changes?"}
    Q1 -->|Yes, simple value| useState["🪝 useState"]
    Q1 -->|Yes, complex state / many actions| useReducer["🪝 useReducer"]
    Q1 -->|No, just store a value or DOM element<br/>WITHOUT re-rendering| useRef["🪝 useRef"]

    Start --> Q2{"Need to share data across<br/>many nested components?"}
    Q2 -->|Yes| useContext["🪝 useContext"]

    Start --> Q3{"Need to sync with something<br/>outside React (API, timer, DOM)?"}
    Q3 -->|After browser paints (99% of cases)| useEffect["🪝 useEffect"]
    Q3 -->|Before browser paints (measure layout)| useLayoutEffect["🪝 useLayoutEffect"]

    Start --> Q4{"Need to optimize performance?"}
    Q4 -->|Cache a computed value| useMemo["🪝 useMemo"]
    Q4 -->|Cache a function reference| useCallback["🪝 useCallback"]
    Q4 -->|Keep UI responsive during<br/>heavy state updates| useTransition["🪝 useTransition"]
    Q4 -->|Defer re-rendering a slow<br/>child using a prop/value| useDeferredValue["🪝 useDeferredValue"]

    Start --> Q5{"Need unique IDs or custom ref API?"}
    Q5 -->|Unique accessible IDs| useId["🪝 useId"]
    Q5 -->|Expose custom methods on a ref| useImperativeHandle["🪝 useImperativeHandle"]
```

---

## ⚔️ Head-to-Head Comparisons

### 1. `useState` vs `useReducer`
| Feature | `useState` | `useReducer` |
|---------|-----------|--------------|
| **Best for** | Independent, simple values (`count`, `isOpen`, `name`) | Complex state with multiple sub-values or rules |
| **How you update** | `setCount(count + 1)` | `dispatch({ type: 'INCREMENT' })` |
| **Mental model** | A single sticky note | A state machine / bank teller |
| **Guide** | [useState](./hooks/useState/README.md) | [useReducer](./hooks/useReducer/README.md) |

---

### 2. `useState` vs `useRef`
| Feature | `useState` | `useRef` |
|---------|-----------|----------|
| **Triggers re-render on change?** | ✅ Yes | ❌ No |
| **Persists across renders?** | ✅ Yes | ✅ Yes |
| **Best for** | UI data you display on screen | DOM elements (`inputRef.current.focus()`), timer IDs, previous values |
| **Guide** | [useState](./hooks/useState/README.md) | [useRef](./hooks/useRef/README.md) |

---

### 3. `useEffect` vs `useLayoutEffect`
| Feature | `useEffect` | `useLayoutEffect` |
|---------|-----------|-------------------|
| **When does it run?** | **After** the browser paints the screen | **Before** the browser paints the screen |
| **Blocks visual paint?** | ❌ No (smooth UI) | ✅ Yes (use sparingly) |
| **Best for** | Fetching data, subscriptions, timers, `document.title` | Measuring DOM size/position to prevent visual flicker |
| **Guide** | [useEffect](./hooks/useEffect/README.md) | [useLayoutEffect](./hooks/useLayoutEffect/README.md) |

---

### 4. `useMemo` vs `useCallback`
| Feature | `useMemo` | `useCallback` |
|---------|-----------|---------------|
| **What does it cache?** | The **result** of calling a function | The **function itself** |
| **Syntax** | `useMemo(() => compute(a), [a])` | `useCallback(() => doStuff(a), [a])` |
| **Equivalent** | — | `useCallback(fn, deps)` === `useMemo(() => fn, deps)` |
| **Best for** | Expensive filtering/sorting/math | Passing stable callbacks to `React.memo` children or `useEffect` |
| **Guide** | [useMemo](./hooks/useMemo/README.md) | [useCallback](./hooks/useCallback/README.md) |

---

### 5. `useTransition` vs `useDeferredValue`
| Feature | `useTransition` | `useDeferredValue` |
|---------|----------------|-------------------|
| **What do you wrap?** | The **state setter call** (`startTransition(() => setFilter(v))`) | The **value** itself (`useDeferredValue(query)`) |
| **Gives you a pending flag?** | ✅ Yes (`isPending`) | ❌ No (compare `value !== deferredValue`) |
| **Best for** | When **you own** the state update | When you receive a value as a **prop** or can't wrap `setState` |
| **Guide** | [useTransition](./hooks/useTransition/README.md) | [useDeferredValue](./hooks/useDeferredValue/README.md) |

---

## 📋 Quick Syntax Reference

```jsx
const [state, setState] = useState(initialValue);
const [state, dispatch] = useReducer(reducer, initialArg);
const value = useContext(MyContext);
const ref = useRef(initialValue);
useImperativeHandle(ref, () => ({ focus: () => {} }), [deps]);
useEffect(() => { /* effect */ return () => { /* cleanup */ }; }, [deps]);
useLayoutEffect(() => { /* pre-paint effect */ }, [deps]);
const cachedValue = useMemo(() => compute(a, b), [a, b]);
const cachedFn = useCallback((x) => doSomething(x, a), [a]);
const [isPending, startTransition] = useTransition();
const deferredVal = useDeferredValue(value);
const id = useId();
```
