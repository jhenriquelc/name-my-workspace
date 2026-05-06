import "@girs/gjs";
import "@girs/gjs/dom";
import "@girs/gnome-shell/ambient";
import "@girs/gnome-shell/extensions/global";
import type Meta from "@girs/meta-18";

/**
 * GNOME Shell's global object with the workspace manager exposed by the
 * runtime.
 */
declare const global: {
  workspace_manager: Meta.WorkspaceManager;
};
