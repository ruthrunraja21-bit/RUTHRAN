# Ruthran S | Portfolio

Static site with no build step. Run `python3 -m http.server 8000` from this directory and visit http://localhost:8000.

GitHub Pages serves the root of gh-pages. To release changes after committing on main, run `git push origin main main:gh-pages`. Live URL https://ruthrunraja21-bit.github.io/RUTHRAN/

Edit index.html for project write-ups, services, email and biography. The topic buttons derive from data-topic attributes. theme.css extends the base styles. pipeline.js animates the portrait and pipeline graphics.

portfolio.js requests public GitHub repositories on load and every 30 minutes while visible. It shows the latest three nonempty, nonfork, unarchived repositories excluding this site. Failed requests use cached results or a profile link. No tokens required. LinkedIn controls its public badge and may block it. The profile link remains available. The badge does not import employment history or posts. Opening the site can send requests to GitHub and LinkedIn.

Space Grotesk is bundled under OFL.txt.
