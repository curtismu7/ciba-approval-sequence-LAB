import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./standalone-ui.css";
import "./th-bridge.css";
import "./tokens.css";
import "./top-menu/top-menu.css";
import "./components/JsonPane.css";
import "./components/SequenceFlowDiagram.css";
import "./components/DiagramStepBar.css";
import "./components/DiagramReel.css";
import "./components/SequenceActorHeader.css";
import "./components/diagram/DiagramControls.css";
import "./components/diagram/StepTimeSelector.css";
import "./app.css";

// The shared stylesheet follows the OS theme unless the View menu explicitly sets data-theme.

createRoot(document.getElementById("root")).render(<App />);
