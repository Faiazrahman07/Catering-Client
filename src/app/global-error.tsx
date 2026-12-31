"use client";

import { useEffect } from "react";
import Link from "next/link";

const styles = {
  html: {
    backgroundColor: "#09090B",
    color: "#ffffff",
    fontFamily: "Arial, Helvetica, sans-serif",
  } as React.CSSProperties,
  body: {
    margin: 0,
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#09090B",
    color: "#ffffff",
    padding: "24px",
    boxSizing: "border-box",
  } as React.CSSProperties,
  card: {
    width: "100%",
    maxWidth: "480px",
    border: "1px solid #27272a",
    borderRadius: "16px",
    backgroundColor: "#18181b",
    padding: "40px 32px",
    textAlign: "center",
    boxSizing: "border-box",
  } as React.CSSProperties,
  title: {
    margin: "0 0 12px",
    fontSize: "26px",
    fontWeight: 700,
    color: "#ffffff",
  } as React.CSSProperties,
  text: {
    margin: "0 0 28px",
    fontSize: "14px",
    lineHeight: 1.6,
    color: "#a1a1aa",
  } as React.CSSProperties,
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    justifyContent: "center",
  } as React.CSSProperties,
  primaryButton: {
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#14b8a6",
    color: "#09090b",
    padding: "12px 20px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
  } as React.CSSProperties,
  secondaryLink: {
    display: "inline-block",
    borderRadius: "8px",
    border: "1px solid #3f3f46",
    backgroundColor: "transparent",
    color: "#e4e4e7",
    padding: "12px 20px",
    fontSize: "14px",
    fontWeight: 600,
    textDecoration: "none",
    cursor: "pointer",
  } as React.CSSProperties,
};

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en" style={styles.html}>
      <body style={styles.body}>
        <title>Something Went Wrong | CaterPro</title>
        <div style={styles.card}>
          <h1 style={styles.title}>Something Went Wrong</h1>
          <p style={styles.text}>
            An unexpected error occurred. Please try again. If the problem
            continues, return to the home page.
          </p>
          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => retry()}
              style={styles.primaryButton}
            >
              Try Again
            </button>
            <Link href="/" style={styles.secondaryLink}>
              Back to Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
