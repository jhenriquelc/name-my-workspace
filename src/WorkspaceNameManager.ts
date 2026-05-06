/*
  Name My Workspace - Display and edit workspace names in GNOME to help you keep your windows organized.
  Copyright (C) 2026  João H. L. Corrêa

  This program is free software; you can redistribute it and/or modify
  it under the terms of the GNU General Public License as published by
  the Free Software Foundation; either version 2 of the License, or
  (at your option) any later version.

  This program is distributed in the hope that it will be useful,
  but WITHOUT ANY WARRANTY; without even the implied warranty of
  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
  GNU General Public License for more details.

  You should have received a copy of the GNU General Public License along
  with this program; if not, see <https://www.gnu.org/licenses/>
*/

import type Meta from "@girs/meta-18";

/**
 * Tracks workspace names and keeps them aligned with the current GNOME
 * workspace manager state.
 */
export class WorkspaceNamesManager {
  private _manager = global.workspace_manager;
  private _names = new Map<Meta.Workspace, string>();
  private _getDefaultWorkspaceName: () => string;
  private _signals: number[] = [];

  constructor(getDefaultWorkspaceName: () => string) {
    this._getDefaultWorkspaceName = getDefaultWorkspaceName;
    this._sync();
    this._connectSignals();
  }

  destroy(): void {
    for (const id of this._signals) {
      this._manager.disconnect(id);
    }
    this._signals = [];
    this._names.clear();
  }

  /**
   * Sets up signals needed to keep the workspace names map up to date.
   */
  private _connectSignals(): void {
    this._signals.push(
      this._manager.connect("notify::n-workspaces", () => this._sync()),
    );
  }

  /**
   * Ensures the cache contains entries for current workspaces and removes
   * stale entries for workspaces that no longer exist.
   */
  private _sync(): void {
    const count = this._manager.n_workspaces;

    const defaultWorkspaceName = this._getDefaultWorkspaceName();

    for (let i = 0; i < count; i++) {
      const workspace = this._manager.get_workspace_by_index(i)!;

      if (!this._names.has(workspace)) {
        this._names.set(workspace, defaultWorkspaceName);
      }
    }

    // clean up removed workspaces
    for (const workspace of Array.from(this._names.keys())) {
      if (!workspace || workspace.index() === -1) {
        this._names.delete(workspace);
      }
    }
  }

  /**
   * Returns the name for the provided workspace.
   */
  private _getName(workspace: Meta.Workspace): string {
    return this._names.get(workspace) ?? "";
  }

  /**
   * Updates the name for a workspace when it is already tracked.
   */
  private _setName(workspace: Meta.Workspace, name: string) {
    if (this._names.has(workspace)) {
      this._names.set(workspace, name);
    }
  }

  /**
   * Gets the name assigned to the currently active workspace.
   */
  getActiveName(): string {
    const workspace = this._manager.get_active_workspace();
    return this._getName(workspace);
  }

  /**
   * Sets the name assigned to the currently active workspace.
   */
  setActiveName(name: string) {
    const workspace = this._manager.get_active_workspace();
    this._setName(workspace, name);
  }
}
