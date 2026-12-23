# Between the Plums - Static fanfiction site

A three-file HTML/CSS/JavaScript website suitable for GitHub Pages. No build tools, frameworks, accounts, or server needed.

## Preview locally
Open `index.html` in a browser. For a local development server, run `python3 -m http.server 8000` inside this folder and visit `http://localhost:8000`.

## Publish to GitHub Pages
1. Create a public GitHub repository, e.g. `between-the-plums`.
2. Upload `index.html`, `styles.css`, and `script.js` to the repository root.
3. Go to Settings > Pages > Build and deployment, select **Deploy from a branch**, choose `main` and `/(root)`, then save.
4. Open the GitHub Pages URL shown in the repository's Pages settings once deployment completes.

## Change the story
- Change the title and summary in `index.html`.
- The full first chapter is in the `chapterText` string in `script.js`. Replace or edit its text; leave the surrounding backticks and the rendering code intact. Avoid literal backtick characters inside the chapter or escape them with a backslash.
- Paragraphs are separated by blank lines. A line with only `---` becomes a decorative scene break.
- Edit colors, spacing, and typography in `styles.css`.
- To add chapters, create separate pages or extend the JavaScript to select chapter data, and add links in the table of contents.

Note: The first chapter is reproduced from the author's submitted draft without proofreading edits. The site description and title are placeholders that can be changed. No plot spoilers appear in the public summary.
