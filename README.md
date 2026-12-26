# Juhayer Mahatab: portfolio

My personal website: who I am, my research, what I've built, and a blog. I'm a
student interested in physics, AI, water systems and research.

**Live site:** <https://jitu31415.github.io/juhayer-mahatab.github.io/>

## What's on the page

- **The Jamuna River in 1988 and 2024,** with a slider to compare them
- **Research:** three videos of how river banks move, and a groundwater
  simulation with its figures
- **Projects:** links to my other repos
- **Blog**
- **Contact**

## Files

| File | What it holds |
| --- | --- |
| `content.json` | Introduction, about text, email, projects and blog posts |
| `index.html` | The page and the research text |
| `site.js` | Shows `content.json`, the figures and the slider |
| `styles.css` | Colours and layout |
| `assets/` | Images and videos |
| `admin/` | The private admin page |

It is plain HTML, CSS and JavaScript, with no framework and no build step.

## Run it locally

The page loads `content.json`, so it needs a small web server. Opening
`index.html` directly won't show the projects or blog.

```bash
git clone https://github.com/Jitu31415/juhayer-mahatab.github.io.git
cd juhayer-mahatab.github.io
python -m http.server 8000
```

Then open <http://localhost:8000>.

## The admin page

Add `admin/` to the end of the site's address. There I can write blog posts, edit
the text and projects, and keep private notes.

Anyone can open the sign-in form, but it only works with my GitHub access token.
Nothing private is stored in this repo: notes are kept in a separate private repo.
The token stays in the browser tab and is sent only to GitHub.

To set it up:

1. Create a **private** repo called `portfolio-private`.
2. Create a [fine-grained access token](https://github.com/settings/personal-access-tokens/new).
   Under *Repository access*, choose *Only select repositories* and pick this repo
   and `portfolio-private`. Under *Permissions*, set *Contents* to *Read and write*.
   Give it an expiry date.
3. Save the token in a password manager and sign in with it.

If the token ever leaks, delete it in GitHub's settings and it stops working.

Changes pushed to `main`, or published from the admin page, go live after a short
wait.
