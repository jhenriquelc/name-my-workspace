NAME=name-my-workspace
DOMAIN=jhenriquelc.github.io
GETTEXT_DOMAIN=$(NAME)@$(DOMAIN)

.PHONY: all pack install clean run pots locale

all: dist/extension.js

node_modules/.package-lock.json: package.json
	npm install

dist/extension.js dist/prefs.js: node_modules/.package-lock.json src/*.ts
	npm run build

schemas/gschemas.compiled: schemas/org.gnome.shell.extensions.$(NAME).gschema.xml
	glib-compile-schemas schemas

locale:
	@rm -rf dist/locale
	@mkdir -p dist/locale
	@find po -name '*.po' -print0 | while IFS= read -r -d '' po_file; do \
		lang=$$(basename "$$po_file" .po); \
		mkdir -p "dist/locale/$$lang/LC_MESSAGES"; \
		msgfmt "$$po_file" -o "dist/locale/$$lang/LC_MESSAGES/$(GETTEXT_DOMAIN).mo"; \
	done

$(NAME).zip: dist/extension.js dist/prefs.js schemas/gschemas.compiled locale
	@cp -r schemas dist/
	@rm -rf dist/po
	@cp metadata.json dist/
	@(cd dist && zip ../$(NAME).zip -9r .)

pack: $(NAME).zip

install: $(NAME).zip
	gnome-extensions install --force $(NAME).zip

clean:
	@rm -rf dist node_modules $(NAME).zip schemas/gschemas.compiled

run: clean all install
	dbus-run-session gnome-shell --devkit --wayland

pots:
	xgettext --from-code=UTF-8 --output=po/$(NAME)@$(DOMAIN).pot src/*.ts
