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
import * as popupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";
import { WorkspaceNamesManager } from "./WorkspaceNameManager.js";

export interface WorkspaceNameEditorParams {
  workspaceManager: WorkspaceNamesManager;
  onNameChanged: (name: string) => void;
  menu: popupMenu.PopupMenu;
}

/**
 * Editor menu item for renaming the active workspace
 */
export const WorkspaceNameEditor = GObject.registerClass(
  class WorkspaceNameEditor extends popupMenu.PopupBaseMenuItem {
    private _entry!: St.Entry;
    private _menuSignalId: number = 0;
    private _entrySignalId: number = 0;
    private _workspaceManager!: WorkspaceNamesManager;
    private _onNameChanged!: (name: string) => void;
    private _menu!: popupMenu.PopupMenu;

    _init() {
      super._init({
        reactive: false,
        can_focus: false,
      });
    }

    setConfig(params: WorkspaceNameEditorParams) {
      this._workspaceManager = params.workspaceManager;
      this._onNameChanged = params.onNameChanged;
      this._menu = params.menu;

      const editorBox = new St.BoxLayout({
        vertical: true,
        style_class: "workspace-name-editor",
      });
      editorBox.set_style("spacing: 6px;");

      editorBox.add_child(
        new St.Label({
          text: _("Rename current workspace"),
          x_align: Clutter.ActorAlign.START,
        }),
      );

      this._entry = new St.Entry({
        text: this._workspaceManager.getActiveName(),
        can_focus: true,
        x_expand: true,
      });
      editorBox.add_child(this._entry);
      this.add_child(editorBox);

      this._menuSignalId = this._menu.connect(
        "open-state-changed",
        (_menu, isOpen) => {
          if (isOpen) {
            const activeName = this._workspaceManager.getActiveName();
            this._entry.set_text(activeName);
          }
        },
      );

      this._entrySignalId = this._entry.clutter_text.connect("activate", () => {
        const name = this._entry.get_text().trim();

        if (name.length === 0) {
          return;
        }

        this._workspaceManager.setActiveName(name);
        this._onNameChanged(this._workspaceManager.getActiveName());
        this._menu.close();
      });
    }

    override destroy(): void {
      this._menu.disconnect(this._menuSignalId);
      this._entry.clutter_text.disconnect(this._entrySignalId);

      super.destroy();
    }
  },
);
