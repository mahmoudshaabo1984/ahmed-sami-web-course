# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static HTML/CSS project from lecture 48 of a web development course (Ahmed Sami): a full-screen "showcase" header with a CSS-only hamburger overlay menu (checkbox hack, no JavaScript). There is no build system, package manager, linter, or test suite.

## Running the Project

Open `index.html` directly in a browser, or serve the folder with any static server. No build step is required.

## Structure

- `index.html` — single page: `.menu-wrap` (hidden checkbox `.toggler` + `.hamburger` icon + `.menu` overlay) followed by `header.showcase`.
- `css/style.css` — core styles: CSS variables in `:root` (`--primary-color`, `--overlay-color`, `--menu-speed`), the `.showcase` section, and its `:before` pseudo-element that carries the background image plus a translucent color tint.
- `css/menu.css` — all hamburger/overlay menu styles. The menu opens via `.toggler:checked ~ .menu` sibling selectors.
- `img/showcase.jpg` — local background image (a dark, portrait-orientation sunset photo).
- `كود الأستاذ/` — the teacher's reference version of the same lecture. It loads its background image from a Pexels URL (requires internet) instead of a local file. Treat it as read-only reference material; do not edit it.

## Key Architecture Notes

- The background image lives on `.showcase:before` with `z-index: -1`. Because `.showcase` is `position: relative` with `z-index: auto`, it does not create a stacking context, so any opaque/semi-opaque `background` set directly on `.showcase` paints **above** the image and tints or hides it. The color tint must therefore live inside the `:before` background (e.g., as a `linear-gradient` layer over the `url(...)` layer), not on `.showcase` itself.
- The local image is dark; with the 75%-opacity `--primary-color` overlay it can look like a flat color. When debugging "the image doesn't show", check overlay opacity and image brightness before suspecting paths.
- Image paths in CSS are relative to the CSS file: use `../img/...` from inside `css/`.

## Conventions

- All CSS comments are written in Arabic (the user is an Arabic-speaking learner); keep new comments in Arabic and explain *why*, not just *what*.
- The surrounding parent folder (`web site test/`) contains multiple experimental copies of this project (`web site48-نهائي`, `web site48 photo from net`, etc.). Work only inside this folder unless explicitly asked otherwise.
