#!/usr/bin/env bash
# Sends the game to Steam from Linux or macOS: bash steam/upload.sh [login name of your build account]
# The free demo: bash steam/upload.sh demo [login name]
# What has to be ready before: steam/README.md, steps 1 to 6.
# Password and Steam Guard code are asked by Valve's own program, steamcmd. This file never sees them.
set -euo pipefail
cd "$(dirname "$0")"
build=app_build from=steam make=pack:win
if [ "${1:-}" = demo ]; then build=app_build_demo from=steam-demo make=pack:demo; shift; fi

if grep -q '"480"' $build.vdf; then
  echo 'The game still has the test number 480. Put your own AppID and depot number into electron/config.cjs, then run: npm run steam:files'; exit 1
fi
if ! ls -d ../release/$from/*-*-* >/dev/null 2>&1; then
  echo "There is no game to send in release/$from. Make it with: npm run $make -- --steam"; exit 1
fi

if [ ! -f steamcmd/steamcmd.sh ]; then
  echo "First time: getting Valve's upload program. It is small, and then updates itself."
  case "$(uname)" in Darwin) pack=steamcmd_osx.tar.gz ;; *) pack=steamcmd_linux.tar.gz ;; esac
  mkdir -p steamcmd
  curl -fsSL "https://steamcdn-a.akamaihd.net/client/installer/$pack" | tar -xz -C steamcmd
  bash steamcmd/steamcmd.sh +quit || echo 'If it says that a file is missing: on Linux steamcmd needs the package lib32gcc-s1.'
fi

account="${1:-}"
if [ -z "$account" ]; then read -r -p 'Login name of your build account (not the name others see): ' account; fi
[ -n "$account" ] || exit 1

# The .vdf files are written for Windows. Here the paths need / instead of \.
trap 'rm -f ./*.tmp.vdf' EXIT
for f in $build.vdf depot_build_*.vdf; do sed -e 's|\\|/|g' -e 's|\(depot_build_[a-z_]*\)\.vdf|\1.tmp.vdf|g' "$f" > "${f%.vdf}.tmp.vdf"; done
mkdir -p ../release/steam-output
bash steamcmd/steamcmd.sh +login "$account" +run_app_build "$PWD/$build.tmp.vdf" +quit
echo 'Sent. Players do not get it yet: now put this build live on the website, steam/README.md, step 9.'
