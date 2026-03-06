import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "./context/auth-context";
import { DataProvider } from "./context/data-context";
import { ProgressProvider } from "./context/ProgressContext";
import { SubscriptionDataProvider } from "./context/subscription-data-context";

const sanitizeReactChild = (child) => {
  if (child === null || child === undefined) return child;
  if (typeof child === "string" || typeof child === "number" || typeof child === "boolean") {
    return child;
  }
  if (Array.isArray(child)) {
    return child.map(sanitizeReactChild);
  }
  if (React.isValidElement(child)) {
    return child;
  }
  if (typeof child === "object") {
    // Keep React internals like portals untouched.
    if (child.$$typeof) return child;
    const extractedMessage = child.error || child.message || child.detail;
    if (typeof extractedMessage === "string" || typeof extractedMessage === "number") {
      return extractedMessage;
    }
    try {
      return JSON.stringify(child);
    } catch (err) {
      return String(child);
    }
  }
  return child;
};

const sanitizePropsChildren = (props) => {
  if (!props || !Object.prototype.hasOwnProperty.call(props, "children")) {
    return props;
  }
  return {
    ...props,
    children: sanitizeReactChild(props.children),
  };
};

if (!React.__WELLDONE_SAFE_CHILD_PATCHED__) {
  const originalCreateElement = React.createElement;
  React.createElement = (type, props, ...children) => {
    const safeChildren = children.map(sanitizeReactChild);
    return originalCreateElement(type, props, ...safeChildren);
  };
  React.__WELLDONE_SAFE_CHILD_PATCHED__ = true;
}

if (!window.__WELLDONE_JSX_RUNTIME_PATCHED__) {
  try {
    // eslint-disable-next-line global-require
    const jsxRuntime = require("react/jsx-runtime");
    if (jsxRuntime?.jsx) {
      const originalJsx = jsxRuntime.jsx;
      jsxRuntime.jsx = (type, props, key) => originalJsx(type, sanitizePropsChildren(props), key);
    }
    if (jsxRuntime?.jsxs) {
      const originalJsxs = jsxRuntime.jsxs;
      jsxRuntime.jsxs = (type, props, key) => originalJsxs(type, sanitizePropsChildren(props), key);
    }
  } catch (err) {
    // no-op
  }

  try {
    // eslint-disable-next-line global-require
    const jsxDevRuntime = require("react/jsx-dev-runtime");
    if (jsxDevRuntime?.jsxDEV) {
      const originalJsxDev = jsxDevRuntime.jsxDEV;
      jsxDevRuntime.jsxDEV = (
        type,
        props,
        key,
        isStaticChildren,
        source,
        self
      ) => originalJsxDev(type, sanitizePropsChildren(props), key, isStaticChildren, source, self);
    }
  } catch (err) {
    // no-op
  }

  window.__WELLDONE_JSX_RUNTIME_PATCHED__ = true;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ProgressProvider>
    <AuthProvider>
      <DataProvider>
        <SubscriptionDataProvider>
          <Router>
            <App />
          </Router>
        </SubscriptionDataProvider>
      </DataProvider>
    </AuthProvider>
  </ProgressProvider>
);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals

reportWebVitals();
