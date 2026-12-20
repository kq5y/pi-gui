#!/usr/bin/env bash
set -euo pipefail

# Match electron-builder 26.8.1's pinned toolset and verify its published hash.
# Its wrapper exports an old libm before calling the host's basename; newer
# runners then fail before mksquashfs even starts. Use bash's own expansion.
root="$(mktemp -d "${1:?expected runner temp directory}/pi-gui-appimage.XXXXXX")"
archive="$root/appimage-tools.tar.gz"
curl --fail --location --retry 3 --output "$archive" \
  'https://github.com/electron-userland/electron-builder-binaries/releases/download/appimage%401.0.2/appimage-tools-runtime-20251108.tar.gz'
printf '%s  %s\n' 'a784a8c26331ec2e945c23d6bdb14af5c9df27f5939825d84b8709c61dc81eb0' "$archive" | sha256sum -c >&2
mkdir "$root/tools"
tar -xzf "$archive" -C "$root/tools"
wrapper="$root/tools/appimage-tool"
grep -Fx 'INVOKED_AS="$(basename "$0")"' "$wrapper" >&2
sed -i 's|^INVOKED_AS="$(basename "$0")"$|INVOKED_AS="${0##*/}"|' "$wrapper"
grep -Fx 'INVOKED_AS="${0##*/}"' "$wrapper" >&2
"$root/tools/mksquashfs" -version >&2
printf '%s\n' "$root/tools"
