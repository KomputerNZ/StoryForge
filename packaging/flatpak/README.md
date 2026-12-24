# Flatpak preparation

Two manifests exist:

| File                                                    | Used for                                                                                                                                                                                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/io.github.KomputerNZ.StoryForge.yml` (repo root)      | The Flatpak bundle attached to GitHub releases (`build_flatpak.yml`). Also fully offline: the workflow bundles `node_modules-x64.tar.gz` and passes it as a local source; Rust crates come from `cargo-sources.json`. The app source stays on the `release` branch. |
| `packaging/flatpak/io.github.KomputerNZ.StoryForge.yml` | The offline variant with tag-pinned, immutable sources and per-arch deps. Kept in-tree for local lint and builds. This fork does not submit to Flathub.                                                                                                             |

## How offline dependencies work

- **Rust:** `cargo-sources.json` vendors every crate from `src-tauri/Cargo.lock`
  (`CARGO_HOME=/run/build/StoryForge/cargo` + the vendored-sources config emitted
  in the same file). CI fails if it drifts from `Cargo.lock`; regenerate after
  lockfile changes:
  ```sh
  uv run https://raw.githubusercontent.com/flatpak/flatpak-builder-tools/41c20aa10819cdb2a4f3ca171758a96d1955c018/cargo/flatpak-cargo-generator.py \
    src-tauri/Cargo.lock -o packaging/flatpak/cargo-sources.json
  ```
- **Frontend:** `node_modules-{x64,arm64}.tar.gz` are attached to every GitHub
  release by `.github/workflows/flatpak-prep.yml` (runs on `release: published`,
  backfill with `workflow_dispatch` + tag). The workflow prints the sha256 of
  each bundle.
- **bun:** upstream release zip per architecture (pinned + `x-checker-data`).

## Per-release checklist

1. Release is published → the `Flatpak Prep` workflow attaches
   `node_modules-x64.tar.gz` and `node_modules-arm64.tar.gz` and prints their
   hashes (see the run log).
2. Regenerate `cargo-sources.json` if `src-tauri/Cargo.lock` changed.
3. In `io.github.KomputerNZ.StoryForge.yml`:
   - bump the `sed` version/date in the `StoryForge` module,
   - bump the three archive URLs (app tarball + both `node_modules` bundles)
     and their `sha256` values (app tarball hash: `shasum -a 256` of
     `https://github.com/KomputerNZ/StoryForge/archive/refs/tags/storyforge-v<version>.tar.gz`).

## Local build

CI (`Flatpak Prep` workflow) lints the manifest with `flatpak-builder-lint`
on every change; build it locally on a Linux machine with
`flatpak run --command=flathub-build org.flatpak.Builder --install <manifest>`.
`org.freedesktop.Sdk.Extension.rust-stable` on GNOME 50 provides rustc 1.98,
which satisfies the app's `rust-version = 1.90`.
