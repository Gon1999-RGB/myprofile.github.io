# Jayson Chalanag — Professional Portfolio

Static personal portfolio hosted on GitHub Pages.

**Live website:** https://gon1999-rgb.github.io/myprofile.github.io/

## Website features

- Responsive red-and-white portfolio with a persistent optional dark theme.
- Search and category filters for featured projects, including expandable project highlights.
- Printable résumé at `resume.html`; select **Print / Save PDF** to print or save a PDF.
- Contact composer, copy-email and copy-message actions, and portfolio sharing.
- Accessible mobile navigation, active section indicators, reading progress, back-to-top, and reduced-motion support.
- Local, precompiled Tailwind CSS and responsive WebP versions of the original profile photo.

The red **Send an Email** button opens Gmail compose with the portfolio recipient prefilled. A regular email-app link is always available. The contact composer prepares a draft in Gmail or the visitor's preferred email app; visitors review and send it themselves. The website does not send, store, or collect visitor messages on a server.

## Maintenance

- `index.html`: primary portfolio content.
- `resume.html`: printable version of the existing public profile.
- `assets/portfolio.css` and `assets/portfolio.js`: interactive features and styling.
- `assets/resume.css`: responsive and print-specific résumé styles.
- `Gon.jpg`: original profile photograph; the smaller WebP derivatives are used when supported.

GitHub Pages serves the static files directly; no runtime installation or server is required. If editing Tailwind utility classes in `index.html` or the main script, rebuild and commit the compiled stylesheet:

```sh
npm ci
npm run build:css
```

To preview locally, serve the repository folder with a static HTTP server and open `index.html`.
