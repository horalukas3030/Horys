# SendGrid Email Agent

This folder contains a small SendGrid mailer for the daily briefing automation.

## 1. Rotate the pasted key

The API key was pasted into chat, so revoke it in SendGrid and create a fresh restricted key with `Mail Send` access.

## 2. Verify the sender

In SendGrid, verify the sender address you want to use. If you meant Gmail, use:

```text
horalukas@gmail.com
```

SendGrid will reject mail from an unverified `from` address.

## 3. Create local env file

Copy `agent/.env.example` to `agent/.env`, then paste the new rotated key there:

```bash
cp agent/.env.example agent/.env
```

Edit `agent/.env`:

```text
SENDGRID_API_KEY=your_new_key_here
SENDGRID_FROM_EMAIL=horalukas@gmail.com
SENDGRID_TO_EMAIL=hora.l@pg.com
SENDGRID_SUBJECT=Daily Weather and Portfolio Briefing
```

## 4. Send a test email

Run:

```bash
node agent/sendgrid-mailer.mjs "SendGrid test from the daily briefing agent."
```

For a briefing saved in a text file:

```bash
node agent/sendgrid-mailer.mjs --file briefing.txt
```

## GitHub Actions daily sending

This repository includes `.github/workflows/daily-briefing.yml`, which runs every day at `00:00 UTC`, equal to `08:00 Asia/Shanghai`.

Add these GitHub repository secrets:

```text
SENDGRID_API_KEY
SENDGRID_FROM_EMAIL
SENDGRID_TO_EMAIL
```

Optional, but recommended if you want strict Windy API verification:

```text
WINDY_API_KEY
```

Then push the repository to GitHub. You can test manually in GitHub from:

```text
Actions -> Daily Weather and Portfolio Briefing -> Run workflow
```

The workflow runs:

```bash
node agent/daily-briefing.mjs
```
