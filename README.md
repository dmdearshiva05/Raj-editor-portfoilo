# Rajvardhan: Video Editor, Cinematographer and Photographer

Portfolio website built with Next.js (App Router), TypeScript, Tailwind CSS, Motion (Framer Motion) and the Google Drive API v3.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run build` then `npm start` | The production version |
| `npm test` | Tests for file naming, Drive listing, caching and the contact form |
| `npm run typecheck` | TypeScript check |

## Where things are

| What | File |
| --- | --- |
| Name, phone, email, location, about text, skills, software, experience, education, page title and SEO description | `src/data/profile.ts` |
| Service cards | `src/components/Services.tsx` |
| Single Drive videos that are always shown | `src/data/pinned-projects.ts` |
| Your photos | `public/images/` |
| Your resume | `public/assets/resume.pdf` |
| Colours and fonts | the `:root` block in `src/app/globals.css` |

## Add your resume

Save the PDF as `public/assets/resume.pdf`, then restart `npm run dev` (or redeploy). The **Download resume** buttons appear by themselves. While the file is missing, no button is shown, so there is never a broken link.

## The video already added

`src/data/pinned-projects.ts` holds one Drive file as your featured video. **It must be public to play for visitors**:

1. Open the file in Google Drive.
2. Share → General access → **Anyone with the link** → **Viewer**.

Until then the live site hides it. On your own computer (`npm run dev`) it shows with a note. Its title comes from the Drive file name; to choose another, add `title` and `category` to the entry.

## Connect a Google Drive folder

After this one-time setup, every video you upload to the folder appears on the site by itself.

### 1. Create a Google Cloud project
Go to <https://console.cloud.google.com>, open the project menu, choose **New project**, give it a name and create it.

### 2. Enable the Google Drive API
In that project: **APIs & Services → Library → Google Drive API → Enable**.

### 3. Create a service account
1. **APIs & Services → Credentials → Create credentials → Service account**.
2. Give it a name such as `portfolio-reader`. No project roles are needed.
3. Open the new service account → **Keys → Add key → Create new key → JSON**. A file downloads.

Keep that file private. Do not put it in this project folder, email it or commit it.

### 4. Make the folder and share it
1. In Google Drive, create a folder such as `Portfolio`.
2. Share it with the service account's email (it ends in `.iam.gserviceaccount.com`) as **Viewer**.
3. Also set **General access → Anyone with the link → Viewer**, so visitors can play the videos. Anyone who has a video's link can then watch it, so upload only work you are happy to show.

### 5. Get the folder ID
Open the folder. In the address `https://drive.google.com/drive/folders/1AbCdEf...`, the part after `/folders/` is the ID.

### 6. Set the environment variables
Copy `.env.example` to `.env.local` and fill it in:

```bash
GOOGLE_SERVICE_ACCOUNT_EMAIL=portfolio-reader@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
GOOGLE_DRIVE_FOLDER_ID=1AbCdEf...
```

`GOOGLE_SERVICE_ACCOUNT_EMAIL` is `client_email` in the JSON file and `GOOGLE_PRIVATE_KEY` is `private_key`, copied with its `\n` characters and wrapped in double quotes. Restart the dev server.

The site asks only for the `drive.metadata.readonly` scope, and the key stays on the server.

### 7. Check it
Open <http://localhost:3000/api/portfolio-videos>. You should see `"drive":"connected"` and your files. If you see `"drive":"error"`, the terminal shows why: usually the folder is not shared with the service account, the ID is wrong, or the key was pasted incompletely.

## Upload new work

Upload videos (MP4 is safest) or photos straight into the folder. Subfolders and Drive shortcuts are not read. Name each file `Category__Title`:

| File name starts with | Appears under |
| --- | --- |
| `Cinematic__` | Cinematic Videos |
| `Wedding__` | Wedding Films |
| `Event__` | Event Videos |
| `Automobile__` | Automobile Shoots |
| `Reels__` | Social Media Reels |
| `Photography__` (or any image without a prefix) | Photography |
| anything else | Other Projects |

Examples: `Wedding__Wedding_Cinematic_Film.mp4`, `Automobile__Car_Cinematic_Edit.mp4`, `Reels__Instagram_Reel_Edit.mp4`.

- **Feature a project:** start the name with `Featured__` (`Featured__Wedding__Haldi.mp4`), or write `#featured` in the file's description in Drive. The first two featured projects show large. With none marked, the newest upload is featured.
- **Description:** the file's Drive description shows under the video player.
- **Order:** newest upload first.
- New uploads appear within about 5 to 7 minutes, or right away with the **Refresh** button. Drive needs some time to process a new video before it can play.
- Deleted or moved files drop off at the next refresh.

## Contact form

Without any setup, **Send message** opens the visitor's email app with the message filled in. The site never claims a message was sent when it was not.

To deliver messages directly, use [Resend](https://resend.com):

1. Sign up with **merajvardhan1999@gmail.com** (without your own domain, Resend only delivers to the account owner's address).
2. Create an API key.
3. Set `RESEND_API_KEY` in `.env.local` and on your host. Restart or redeploy.
4. Send yourself a test message and check the spam folder too.

With your own domain verified in Resend, you can also set `CONTACT_FROM_EMAIL`.

## Deploy to Vercel

1. Put the project in a GitHub repository (`.gitignore` already keeps `.env.local` out).
2. At <https://vercel.com>, choose **Add New → Project** and import the repository. The defaults are right for Next.js.
3. Under **Environment Variables**, add the values from your `.env.local`. For `GOOGLE_PRIVATE_KEY`, paste the value without the surrounding quotes.
4. Set `NEXT_PUBLIC_SITE_URL` to your final address, for example `https://your-name.vercel.app`.
5. Deploy. After changing any variable or adding the resume, redeploy.

Or from this folder, with no GitHub: `npx vercel`, then `npx vercel --prod`.

## Limits to know about

- Playback uses Google Drive's embedded player, so its quality and speed are Drive's. Very popular files can hit Drive's temporary playback limit. If that becomes a problem, move videos to YouTube or Vimeo.
- Refresh and contact rate limits are kept in memory per server instance.
