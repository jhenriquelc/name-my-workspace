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

import Gio from "gi://Gio";
import { Extension, gettext as _ } from "resource:///org/gnome/shell/extensions/extension.js";
import * as main from "resource:///org/gnome/shell/ui/main.js";
import { WorkspaceNameIndicator, setDefaultWorkspaceNameGetter } from "./WorkspaceNameIndicator.js";

/**
 * GNOME Shell extension entry point that adds the workspace name indicator
 * to the top bar.
 */
export default class NameMyWorkspaceExtension extends Extension {
  gsettings?: Gio.Settings;
  defaultWorkspaceName!: string;
  private _indicator?: InstanceType<typeof WorkspaceNameIndicator>;

  enable() {
    this.gsettings = this.getSettings();
    this.initTranslations("name-my-workspace@jhenriquelc.github.io");
    this.defaultWorkspaceName = this.gsettings.get_string("default-workspace-name");
    setDefaultWorkspaceNameGetter(() => this.gsettings?.get_string("default-workspace-name") || _("Workspace"));
    this._indicator = new WorkspaceNameIndicator(1, "Workspace Name Indicator");
    main.panel.addToStatusArea(this.uuid, this._indicator, 1, "left");
  }

  disable() {
    this.gsettings = undefined;
    this._indicator?.destroy();
    this._indicator = undefined;
  }
}
