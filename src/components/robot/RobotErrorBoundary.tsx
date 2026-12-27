"use client";

import { Component, type ReactNode } from "react";
import RobotFallback from "./RobotFallback";

/**
 * Scoped boundary: a WebGL/context failure inside the hero Canvas degrades to
 * the static mascot instead of taking the homepage down.
 */
export default class RobotErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  /* Let the hero lift its loading veil even when the 3D chunk dies, so a
     WebGL failure can never strand the visitor on the loader. */
  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? <RobotFallback /> : this.props.children;
  }
}
