# WE store website (store.poshwithwe.com)

Website files for store.poshwithwe.com.

Every push to the main branch is copied to the live site by we-deploy.php on the server (GitHub webhook).
Only website files are copied (html, css, js, images, pdf, docx). Nothing on the server is deleted, and every changed file is backed up first.

The training video and server settings are not in this repo.

## How to publish a change
Commit the changed files to `main`. GitHub calls the webhook, and the site updates within a minute.
The log of recent runs: https://store.poshwithwe.com/we-deploy.php?status=1

Deploys are signed (GitHub webhook secret + ~/.we-deploy-secret), since 22 Dec 2026.
