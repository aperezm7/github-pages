# Alejandro Pérez-Muñoz — portfolio

Static GitHub Pages site for Alejandro Pérez-Muñoz, biologist and AI engineer.

The page is plain HTML, CSS, and JavaScript. There is no server runtime. The CV is shipped as `assets/AlejandroPerez-ai-engineer.pdf`.

## Local preview

```bash
python3 -m http.server 8080
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). Section URLs use hashes, for example `/#projects` and `/#ofrezco`.

## Turn GitHub Pages on after merge

This repository does **not** enable Pages by itself. After this work is merged to `main`:

1. Open **Settings → Pages** on [github.com/aperezm7/github-pages](https://github.com/aperezm7/github-pages).
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. If the first deploy did not run, open **Actions → Deploy GitHub Pages** and use **Run workflow**, or push a commit to `main`.

The workflow `.github/workflows/pages.yml` uploads the repository root, including the PDF, and deploys it with the official Pages actions. Until Pages is enabled with the GitHub Actions source, that workflow cannot publish the site.

Expected project URL after Pages is on: `https://aperezm7.github.io/github-pages/`.

## CV download

**Download CV** points at the static PDF and uses the HTML `download` attribute. `js/main.js` also fetches the file and saves it as `AlejandroPerez-ai-engineer.pdf`. If that helper cannot run, the browser follows the PDF URL.

## Content sources

- CV PDF: summary, skills, experience, Telco churn, MAPI, education, awards, leadership, contact.
- Public GitHub repositories: MAPI, extinction-risk-rank, microbiome-habitat, species-climate-range, telco-churn-prediction.
- `bioRAG` and `Gapture` exist but are private, so they are not linked here.
