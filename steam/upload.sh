#!/usr/bin/env bash
# Sends the game to Steam from Linux or macOS: bash steam/upload.sh [login name of your build account]
# What has to be ready before: steam/README.md, steps 1 to 6.
# Password and Steam Guard code are asked by Valve's own program, steamcmd. This file never sees them.
set -euo pipefail
cd "$(dirname "$0")"

if grep -q '"480"' app_build.vdf; then
  echo 'The game still has the test number 480. Put your own AppID and depot number into electron/config.cjs, then run: npm run steam:files'; exit 1
fi
if ! ls -d ../release/steam/*-*-* >/dev/null 2>&1; then
  echo 'There is no game to send in release/steam. Make it with: npm run pack:win -- --steam'; exit 1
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
for f in app_build.vdf depot_build_*.vdf; do sed -e 's|\\|/|g' -e 's|\(depot_build_[a-z]*\)\.vdf|\1.tmp.vdf|g' "$f" > "${f%.vdf}.tmp.vdf"; done
mkdir -p ../release/steam-output
bash steamcmd/steamcmd.sh +login "$account" +run_app_build "$PWD/app_build.tmp.vdf" +quit
echo 'Sent. Players do not get it yet: now put this build live on the website, steam/README.md, step 9.'
