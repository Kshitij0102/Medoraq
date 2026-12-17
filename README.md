# Medoraq

Medoraq is a lightweight study website for MBBS students. It is built with plain HTML, CSS and JavaScript and is designed to deploy as a static website on Cloudflare Pages.

The current preview focuses on Anatomy and Pharmacology drug notes. It has no account system or server; study progress is stored in the learner's browser on that device.

## What is available

- Anatomy topic outlines, revision notes, MCQs, practice questions and educational clinical cases.
- A searchable Drug Info library with linked references and section-based question prompts.
- A built-in Anatomy tutor demo, a local progress dashboard and a College Library page.
- Responsive light and dark themes.

College-specific notes and past papers are not included until reviewed source material is available. Practice questions are labelled separately from attributed past-paper questions.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home and study dashboard |
| `study.html` | Anatomy topic map |
| `notes.html` | Anatomy revision notes |
| `pyqs.html` | PYQ-style practice questions |
| `mcqs.html` | Anatomy MCQ quiz |
| `cases.html` | Clinical case practice |
| `drugs.html` | Pharmacology Drug Info library |
| `search.html` | Search results for Anatomy and drugs |
| `college.html` | College resource status and external links |
| `tutor.html` | Local Anatomy FAQ demo |
| `leaderboard.html` | Study stats on this device |
| `about.html` | Project information and privacy details |
| `404.html` | Not-found page |

## Project files

| File or folder | Purpose |
| --- | --- |
| `style.css` | Shared responsive styles and light/dark themes |
| `script.js` | Shared navigation, search, progress and page interactions |
| `anatomy-data.js` | Anatomy topics, notes, questions, cases and tutor replies |
| `drug-data.js` | Drug categories, study notes and source links |
| `drug-questions.js` | Drug section questions and their source references |
| `_headers` | Cloudflare Pages security response headers |
| `robots.txt` | Search crawler access rules |
| `favicon.svg` | Browser tab icon |
| `scripts/package-site.ps1` | Rebuilds the Direct Upload ZIP from the current website files |
| `medoraq-deploy.zip` | Website-only bundle for Cloudflare Pages drag-and-drop upload |

All site files stay at the repository root so the links work on Cloudflare Pages without a build step.

## Preview locally

You can open `index.html` in a browser. For a local web-server preview, open PowerShell in this folder and run:

```powershell
python -m http.server 8000
```

Then visit <http://localhost:8000>. Press `Ctrl+C` in PowerShell to stop the local preview.

## Add study material

Anatomy material belongs in `anatomy-data.js`, not in `script.js`. The file has commented sample objects for topics, notes, MCQs, practice questions and clinical cases at the bottom. Copy the matching sample, give the item a unique `id`, and include a source link for factual content. The Notes, PYQs, MCQs, Cases, Search and Anatomy Tutor pages read from this shared data file.

Add Pharmacology material to the matching category in `drug-data.js`. Keep each note connected to its references. Section questions belong in `drug-questions.js`; identify practice prompts as practice and only use a past-paper label when the linked paper and page have been checked.

Use English for website copy. Keep educational content sourced and ask a qualified teacher to review medical facts before relying on them for exams or clinical decisions. Medoraq is a study aid, not a diagnostic or prescribing tool.

## Deploy to Cloudflare Pages

### Git-connected project

Connect the GitHub repository to Cloudflare Pages, select `main` as the production branch, and keep the repository root as the site directory. This is a static site: leave the build command blank and point the output directory at the repository root. Pages serves the top-level `index.html` as the home page. See [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) and [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/).

### Direct Upload ZIP

Run this from PowerShell in the repository folder whenever the site files change:

```powershell
.\scripts\package-site.ps1
```

The script replaces `medoraq-deploy.zip` with a bundle containing only the website files. In Cloudflare Pages, use the drag-and-drop upload flow and select the ZIP. Cloudflare documents ZIP upload in its [Direct Upload guide](https://developers.cloudflare.com/pages/get-started/direct-upload/).

Use the deployment method already configured for your Cloudflare Pages project. Cloudflare does not let an existing Git-connected project switch to Direct Upload, or vice versa.

## Privacy

There is no login. Topic completion, quiz counts, goals and streaks stay in local browser storage on the current device and do not sync between devices. See `about.html` for details about the preview and its external services.
