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
import { Provider } from "react-redux";
import { store } from "./App/redux/store";
// Suppress extension errors, unhandled rejections, and console noise
(function () {
  const isExtNoise = (val) => {
    if (!val) return false;
    const str = typeof val === 'string' ? val : (val?.message || val?.stack || val?.reason || (typeof val?.toString === 'function' ? val.toString() : ''));
    return /chrome-extension:\/\/|moz-extension:\/\/|safari-extension:\/\/|MetaMask|metamask|inpage\.js|nkbihfbeogaeaoehlefnkodbefgpgknn|couponCollection|ObjectMultiplex|background-liveness|\[BHK\]|contentscript\.js|ERR_FAILED chrome-extension/i.test(str);
  };

  window.addEventListener("error", (e) => {
    if (isExtNoise(e?.message) || isExtNoise(e?.filename) || isExtNoise(e?.error)) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      return true;
    }
  }, true);

  window.addEventListener("unhandledrejection", (e) => {
    if (isExtNoise(e?.reason)) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      return true;
    }
  }, true);

  const origError = console.error;
  const origWarn = console.warn;
  const origLog = console.log;

  console.error = function (...args) {
    if (args.some(isExtNoise) || args.some(a => typeof a === 'string' && a.includes('overlayInnerStyle'))) {
      return;
    }
    return origError.apply(console, args);
  };

  console.warn = function (...args) {
    if (args.some(isExtNoise) || args.some(a => typeof a === 'string' && a.includes('overlayInnerStyle'))) {
      return;
    }
    return origWarn.apply(console, args);
  };

  console.log = function (...args) {
    if (args.some(isExtNoise)) {
      return;
    }
    return origLog.apply(console, args);
  };
})();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ProgressProvider>
    <AuthProvider>
      <DataProvider>
        <SubscriptionDataProvider>
          <Router>
            <Provider store={store}>
            <App/>
            </Provider>      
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
