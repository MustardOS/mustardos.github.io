The source of the MustardOS website, published at [muos.dev](https://muos.dev).

## Contributing

Small documentation and accuracy fixes are welcome. If you'd like to contribute:

1. Fork the repository and create a branch for your change.
2. Set up a local preview:
   - Install Ruby and Bundler if needed.
   - Run `bundle install`.
   - Run `bundle exec jekyll serve` to preview the site locally.
3. Open a pull request.

CI builds the site with `bundle exec jekyll build`, so a local build is a good
sanity check before opening a pull request.

### Data copied from the other repositories

Keep the `frontend`, `internal` and `roux` repositories beside this one, then
run the script for the data that changed:

- `_scripts/sync-glyph-library.py`: glyphs the Theme Lab can search
- `_scripts/sync-manifests.py`: systems, cores, core versions and BIOS files
- `_scripts/sync-bios.py`: known good copies of each BIOS file, to run after
  `sync-manifests.py`
- `_scripts/sync-profile-schema.py`: settings for the Profile Builder
- `_scripts/sync-tasks.py ../internal`: the Task Toolkit list
- `_scripts/sync-theme-keys.py`: theme settings, their starting values and the
  `theme.json` schema for code editors

The web dashboard on the device shares the look and activity code of this site.
After a change to `assets/js/activity.js`, the shared styles, fonts or logo, run
`bundle exec ruby _scripts/sync-dashboard.rb ../internal` to copy them across.

### Publishing a release

Images are downloaded from the
[release repository](https://github.com/MustardOS/release/releases) on GitHub.
Each version has one tag for the Full Release and one ending in `_LFM` for Low
Fat Mustard. `_data/editions.json` holds their names and descriptions.

1. Run `_scripts/release.py` to see which images, uploads, notes or song details
   are still needed.
2. Run `_scripts/release.py publish` to make the new release the current one and
   move the last one to the archive.
3. Upload the images Roux has compressed to the two GitHub releases.
4. Run `_scripts/release.py downloads` to list the uploaded images on the
   website. Run it again after each upload.

### Where to look

- `release/`: release pages and metadata
- `installation/`: installation guide
- `_data/`: shared site data
- `_data/bios_extra.json`: good BIOS copies missing from the public list
- `_data/fun.yml`: seasonal effects, search words and other hidden extras
- `_data/menu.yml`: the links along the top and in the side menu, the page
  widths offered at the top, and whether the site starts dark or light
- `_includes/` and `_layouts/`: shared templates
- `_includes/scripts.html`: loads the scripts named by an editor or tool page
- `_sass/tokens.scss`: the dark and light colours
- `_sass/look.scss`: fonts and corner sizes
- `_sass/shared.scss`: the list of styles shared with the web dashboard
- `assets/js/tool-common.js`: opening, dropping and saving files, status lines
  and other code shared by the tools
- `assets/js/zip.js`: writes ZIP files for the tools
- `_plugins/`: the menu, page titles and search index
