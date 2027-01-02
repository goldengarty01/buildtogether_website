#!/usr/bin/env bash
# Deploy the website to the Hostinger VPS (srv2041325).
#
#   npm run deploy            deploys the latest commit on main
#
# It sends the committed code (not uncommitted changes) over SSH, builds it on the server in a new
# release folder, switches the site to it and restarts the service. The last 5 releases are kept:
# to roll back, point /var/www/buildtogether/current at an older folder and restart the service.
# Needs: your SSH key added to the VPS in hPanel. Settings/keys live on the server in shared/.env.
set -euo pipefail

SERVER="${DEPLOY_SERVER:-root@187.126.120.176}"
BRANCH="${DEPLOY_BRANCH:-main}"
APP=/var/www/buildtogether

cd "$(git rev-parse --show-toplevel)"
SHA=$(git rev-parse --short "$BRANCH")
RELEASE="$(date +%Y%m%d-%H%M%S)-$SHA"
echo "Deploying $BRANCH ($SHA) to $SERVER as release $RELEASE"
if [ -n "$(git status --porcelain)" ]; then
  echo "Note: you have uncommitted changes; they are NOT included. Only commit $SHA is deployed."
fi

git archive --format=tar "$BRANCH" | ssh -o BatchMode=yes "$SERVER" "
  set -e
  R=$APP/releases/$RELEASE
  install -d -o buildtogether -g buildtogether \$R
  tar -x -C \$R
  chown -R buildtogether:buildtogether \$R
  ln -sfn $APP/shared/.env \$R/.env
  cd \$R
  echo 'Installing and building...'
  sudo -u buildtogether env PATH=/opt/node22/bin:/usr/bin:/bin HOME=/var/www/buildtogether-home \
    sh -c 'npm ci --no-audit --no-fund --loglevel=error && npm run build --silent'
  ln -sfn \$R $APP/current
  systemctl restart buildtogether-website
  sleep 2
  systemctl is-active --quiet buildtogether-website
  curl -fsS -o /dev/null http://127.0.0.1:3100/ && echo 'Site is up.'
  ls -1dt $APP/releases/* | tail -n +6 | xargs -r rm -rf
"
echo "Done: $RELEASE is live."
