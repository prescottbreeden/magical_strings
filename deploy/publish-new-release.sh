#!/usr/bin/env bash
# Runs on the InMotion server (no Node there): pull the repo, back up the live
# site, then make public_html match build/ exactly.
#
# Install:  cp ~/magical_strings/deploy/publish-new-release.sh ~/ && chmod +x ~/publish-new-release.sh
set -euo pipefail

cd ~/magical_strings
git pull --ff-only

cd ~
rm -rf ms_backup
cp -a public_html ms_backup

# --delete removes files from old releases; the excludes protect things cPanel
# and SSL renewal rely on that aren't part of the site.
rsync -a --delete \
  --exclude '.well-known/' \
  --exclude 'cgi-bin/' \
  --exclude '.ftpquota' \
  magical_strings/build/ public_html/

echo "Published $(git -C ~/magical_strings log -1 --format='%h %s')"
echo "Previous site backed up to ~/ms_backup (restore: rsync -a --delete ~/ms_backup/ ~/public_html/)"
echo
echo "NEXT: cPanel → Cache Manager → Purge Full Cache (NGINX may serve old pages until purged)."
