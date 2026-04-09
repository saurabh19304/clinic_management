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
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ProgressProvider>
    <AuthProvider>
      <DataProvider>
        <SubscriptionDataProvider>
          <Router
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <App />
          </Router>
        </SubscriptionDataProvider>
      </DataProvider>
    </AuthProvider>
  </ProgressProvider>
);
{
  /* <ErrorBoundary

  fallback={<div>Something went wrong,Please Try again later.</div>}
> */
}

{
  /* </ErrorBoundary> */
}
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals

reportWebVitals();
