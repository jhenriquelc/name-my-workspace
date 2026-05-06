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
