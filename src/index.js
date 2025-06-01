import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "./context/auth-context";
import { DataProvider } from "./context/data-context";
// import { ErrorBoundary } from "react-error-boundary";
import { LoginProvider } from "./context/LoginContext";
import { ProgressProvider } from "./context/ProgressContext";
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ProgressProvider>
    <LoginProvider>
      <AuthProvider>
        <DataProvider>

          <Router>
            <App />
          </Router>

        </DataProvider>
      </AuthProvider>
    </LoginProvider>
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
