import { Component, type ReactNode } from "react";

/**
 * rc7-diner-mall: an optional GLB must not blank the city. A failed load throws into GameApp's Boundary, which
 * replaces the whole app with an error line. This boundary sits around the one optional kit (WCD-2776) and renders
 * its fallback (city-view.tsx draws a plain procedural block of the same footprint) if that file fails to load.
 */
export class KitBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
