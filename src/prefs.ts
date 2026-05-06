import Adw from "gi://Adw";
import Gio from "gi://Gio";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

/**
 * Preferences dialog for configuring the extension settings.
 */
export default class GnomeRectanglePreferences extends ExtensionPreferences {
  _settings?: Gio.Settings;

  constructor(metadata: any) {
    super(metadata);
    this.initTranslations(metadata.uuid);
  }

  fillPreferencesWindow(window: Adw.PreferencesWindow): Promise<void> {
    this._settings = this.getSettings();

    const page = new Adw.PreferencesPage({
      title: _("General"),
      iconName: "dialog-information-symbolic",
    });

    const defaultsGroup = new Adw.PreferencesGroup({
      title: _("Defaults"),
      description: _("Configure default values for the extension"),
    });
    page.add(defaultsGroup);

    const defaultWorkspaceName = new Adw.EntryRow({
      title: _("Default Workspace Name"),
      // subtitle: _("The default name for new workspaces. Leave empty to use the default name provided by the extension."),
    });
    defaultsGroup.add(defaultWorkspaceName);

    window.add(page);

    this._settings!.bind(
      "default-workspace-name",
      defaultWorkspaceName,
      "text",
      Gio.SettingsBindFlags.DEFAULT,
    );

    return Promise.resolve();
  }
}
