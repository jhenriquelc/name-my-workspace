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

import Clutter from "gi://Clutter";
import GObject from "gi://GObject";
import St from "gi://St";
import { gettext as _ } from "resource:///org/gnome/shell/extensions/extension.js";
import * as panelMenu from "resource:///org/gnome/shell/ui/panelMenu.js";
import * as popupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";
import { WorkspaceNameEditor } from "./WorkspaceNameEditor.js";
import { WorkspaceNamesManager } from "./WorkspaceNameManager.js";

let getDefaultWorkspaceName = () => "";

export function setDefaultWorkspaceNameGetter(getter: () => string): void {
  getDefaultWorkspaceName = getter;
}

/**
 * Panel indicator that exposes the workspace name controls in the GNOME top
 * bar.
 */
export const WorkspaceNameIndicator = GObject.registerClass(
  class WorkspaceNameIndicator extends panelMenu.Button {
    private _label!: St.Label;
    private _workspaceManager!: WorkspaceNamesManager;
    private _editor?: InstanceType<typeof WorkspaceNameEditor>;
    private _managerSignals!: number[];

    _init() {
      super._init(0, _("Workspace Name Indicator"));

      this._managerSignals = [];
      this._workspaceManager = new WorkspaceNamesManager(getDefaultWorkspaceName);
      const workspaceManager = this._workspaceManager;

      const box = new St.BoxLayout({
        style_class: "panel-status-menu-box",
      });

      // Fix spacing
      box.set_style("spacing: 0px; padding-left: 0px; padding-right: 6px;");

      const icon = new St.Icon({
        icon_name: "preferences-desktop-multitasking-symbolic",
        style_class: "system-status-icon",
      });
      icon.set_style("padding-left: 0px;");
      box.add_child(icon);

      this._label = new St.Label({
        text: workspaceManager.getActiveName(),
        y_align: Clutter.ActorAlign.CENTER,
      });
      const label = this._label;
      box.add_child(this._label);

      this.add_child(box);

      if (this.menu instanceof popupMenu.PopupMenu) {
        this._editor = new WorkspaceNameEditor();
        this._editor.setConfig({
          workspaceManager,
          onNameChanged: (name: string) => {
            label.set_text(name);
          },
          menu: this.menu,
        });
        this.menu.addMenuItem(this._editor);
      }

      this._connect_signals(workspaceManager);
    }

    private _connect_signals(workspaceManager: WorkspaceNamesManager) {
      const label = this._label;

      this._managerSignals.push(
        global.workspace_manager.connect("active-workspace-changed", () => {
          label.set_text(workspaceManager.getActiveName());
        }),
      );
    }

    override destroy(): void {
      for (const id of this._managerSignals ?? []) {
        global.workspace_manager.disconnect(id);
      }

      this._managerSignals = [];

      this._editor?.destroy();
      this._workspaceManager?.destroy();

      super.destroy();
    }
  },
);
