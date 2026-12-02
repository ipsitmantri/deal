# DEAL project page

A static page with no build step. Open `index.html` in a browser to preview it.

## Layout

```
index.html              the page
static/css/index.css    styles (colors follow the paper's figures)
static/css/bulma.min.css
static/js/index.js      query explorer, comparison sliders, token viewer, tables
static/js/tokens.js     32 x 32 PCA colors of the token maps (DINOv3, CLIP, SigLIP 2, DEAL)
static/img/             result images, portraits, logos
static/videos/          method.mp4 (Manim), stuttgart.mp4, apartment.mp4
```

## Before publishing

1. In `index.html`, fill the `LINKS` block near the top (paper, code). An empty link greys the button out.
2. Replace the BibTeX entry (search for `EDIT HERE`) once the arXiv ID exists.

## Adding results

All widgets read their content from the lists at the top of each block in `static/js/index.js`.
A new image with queries is one entry in an `explorer(...)` call, and a new comparison is one entry in a `compare(...)` call.

## Method video

`method.mp4` is rendered from `DEAL_Talk_project/anim/method_short.py` (manim 0.19.2):

```
manim method_short.py MethodShort
ffmpeg -i media/videos/method_short/1080p30/MethodShort.mp4 -c:v libx264 -crf 23 -pix_fmt yuv420p -an -movflags +faststart method.mp4
```

## Hosting on a branch of the code repository

```
git checkout --orphan gh-pages
git rm -rf .
cp -r /path/to/DEAL_project_page_v2/. .
git add . && git commit -m "Project page" && git push origin gh-pages
```

Then select the branch `gh-pages` and the folder `/ (root)` under Settings, Pages.

The layout is adapted from the Nerfies template (CC BY-SA 4.0), which the footer credits.
