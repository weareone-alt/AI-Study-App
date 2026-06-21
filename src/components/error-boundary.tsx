"use client";

import { Component } from "react";

import { logError } from "@/lib/debug";

import { Button } from "./ui/button";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  feature?: string;
  fallbackHome?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorId: string | null;
  errorMessage: string | null;
  errorStack: string | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorId: null,
      errorMessage: null,
      errorStack: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const errorId = `err_${crypto.randomUUID().slice(0, 8)}`;

    return {
      hasError: true,
      errorId,
      errorMessage: error.message,
      errorStack: error.stack ?? null,
    };
  }

  componentDidCatch(error: Error) {
    const errorId = this.state.errorId ?? "unknown";
    const feature = this.props.feature ?? "App";

    logError(feature, error.message, {
      stage: "ErrorBoundary",
      details: {
        errorId,
        feature,
        timestamp: new Date().toISOString(),
      },
      stack: error.stack,
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      errorId: null,
      errorMessage: null,
      errorStack: null,
    });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isDev = process.env.NODE_ENV !== "production";
    const homePath = this.props.fallbackHome ?? "/dashboard";

    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-muted-foreground text-sm">
            An unexpected error occurred. You can try again or return home.
          </p>
          <p className="text-muted-foreground font-mono text-xs">
            Error ID: {this.state.errorId}
          </p>
        </div>

        {isDev && this.state.errorMessage && (
          <div className="bg-destructive/5 border-destructive/20 max-w-lg overflow-auto rounded-lg border p-4 text-left">
            <p className="text-destructive text-sm font-medium">
              {this.state.errorMessage}
            </p>
            {this.state.errorStack && (
              <pre className="text-muted-foreground mt-2 max-h-48 overflow-auto text-xs">
                {this.state.errorStack}
              </pre>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={this.handleRetry}>
            Try Again
          </Button>
          <Button
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.href = homePath;
              }
            }}
          >
            Return Home
          </Button>
        </div>
      </div>
    );
  }
}
