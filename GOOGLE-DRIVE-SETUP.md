# Connect Google Drive to kineticAI (one-time, ~10 minutes)

The site code is already done. Google just needs to know the site is yours,
so you create three values in Google Cloud and paste them into script.js.

## 1. Create a Google Cloud project
Go to https://console.cloud.google.com and create a project (name it kineticAI).

## 2. Turn on the two APIs
APIs & Services > Library, search and Enable both:
- Google Drive API
- Google Picker API

## 3. OAuth consent screen
APIs & Services > OAuth consent screen (Google Auth Platform):
- Audience: External
- App name: kineticAI, your email for support/developer contact
- While testing, add your own Google account under Test users
- Scope needed: https://www.googleapis.com/auth/drive.file
  (drive.file = the site can only open files the user picks. Nothing else.)

## 4. Create the OAuth Client ID
APIs & Services > Credentials > Create credentials > OAuth client ID:
- Application type: Web application
- Authorized JavaScript origins: https://jordanbrowne501.github.io
- Leave Authorized redirect URIs empty
- Copy the Client ID (ends in .apps.googleusercontent.com)
- You do NOT need the client secret. Never put it in the site.

## 5. Create and restrict the API key
Credentials > Create credentials > API key, then Edit the key:
- Application restrictions: Websites, add both:
  - https://jordanbrowne501.github.io/*
  - https://docs.google.com/*
- API restrictions: Restrict key > Google Picker API + Google Drive API
- Copy the key (starts with AIza)

## 6. Get the project number
IAM & Admin > Settings: copy the Project number (digits only).

## 7. Paste the three values into script.js
At the top of script.js, replace:
- GOOGLE_CLIENT_ID  -> your Client ID
- GOOGLE_API_KEY    -> your API key
- GOOGLE_APP_ID     -> your project number

Upload script.js (and index.html) to the repo, hard-refresh, tap
Google Drive, sign in, pick a video. It loads into the player and
grades exactly like an uploaded clip.

Notes:
- The Client ID and API key are meant to be visible in a web app.
  The website restrictions in step 5 are what keep other sites from using them.
- Until the app is verified by Google, only accounts you add as
  Test users can use Drive sign-in (up to 100). That's fine for testing;
  verification is only needed to open it to everyone.
