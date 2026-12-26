# Juhayer Mahatab: portfolio

My personal website: a single page about who I am, what I've built and how to
reach me. I'm a student interested in physics, AI, water systems and research.

**Live site:** <https://jitu31415.github.io/juhayer-mahatab.github.io/>

## What's on the page

- **About:** a short introduction.
- **Projects:**
  - Simulating climate change in Python
  - Finding the Beer-Lambert law with the Monte Carlo method
  - A space shooter game in Python
- **Contact:** email and GitHub.

## Built with

- One HTML page, with no framework and no build step
- [Tailwind CSS](https://tailwindcss.com), loaded from its CDN
- A small stylesheet for the fade-in animation and letter spacing

## Run it locally

Download or clone the repo and open `index.html` in a browser. You need an
internet connection, because Tailwind loads from the web.

```bash
git clone https://github.com/Jitu31415/juhayer-mahatab.github.io.git
```

## Making changes

| To change | Edit |
| --- | --- |
| Text, projects, links | `index.html` |
| Colours and layout | The Tailwind classes in `index.html` |
| Animation and letter spacing | `styles.css` |

To add a project, copy one of the three cards in the Projects section of
`index.html`, then change its title, description and link.

The site is hosted on GitHub Pages. Changes pushed to `main` go live after a
short wait.

## To do

- [ ] Add real links to the three projects and the GitHub profile (they are
      placeholders for now)
- [ ] Change the browser tab title from "Your Portfolio"
- [ ] Use one spelling of the name: the page has both "Juhayer" and "Juhyer"
- [ ] Move `scroll-behavior: smooth` from `body` to `html` in `styles.css`, so
      the menu links scroll smoothly
