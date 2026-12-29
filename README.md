# Ahmed Sami Web Development Course

My notes and practice code from the Arabic course **Rock Foundation in the Web World** (صخرة الأساس في عالم الويب) by Ahmed Samy El-khouly on Udemy.

---

## Student Information

| Field | Detail |
|-------|--------|
| Student | Mahmoud Shaabo |
| Teacher | Ahmed Samy El-khouly |
| Teacher channel | [Ahmed Samy on YouTube](https://www.youtube.com/@ahmedthebest) |
| Course | [Rock Foundation in the Web World](https://www.udemy.com/course/rockforweb/) |
| Rating | 4.8 / 5 — Arabic — 8 hr 55 min — 55 lectures |

---

## Repository Structure

```
ahmed-sami-web-course/
├── code/          ← practice files built during lectures
│   ├── section1/      lectures 4–6    (intro — raw Notepad-style code)
│   ├── section2/      lectures 8–18   (HTML)
│   ├── section3/      lectures 20–38  (CSS)
│   ├── section4/      lectures 40–44  (DevTools, deployment, SEO, NVDA)
│   └── section5/      lectures 45–48  (hamburger menu and showcase)
├── lectures/      ← Arabic study notes and code examples (.txt)
│   ├── section1/      lectures 4–6
│   ├── section2/      lectures 8–18
│   ├── section3/      lectures 20–38
│   ├── section4/      lectures 40–44
│   └── section5/      lectures 45–48
└── web code/      ← original teacher source files (kept as-is)
    ├── section1/      003.html, 004.html
    ├── section2/      002.html – 011 blog.html
    ├── section3/      teacher CSS bundle
    ├── section4/      links.txt
    └── section5/      full hamburger-menu project
```

> **Section 1:** The teacher wrote code directly in Notepad during this intro section. Files in `code/section1/` are raw text fragments with no `<!DOCTYPE>` or full HTML structure. Lecture notes in `lectures/section1/` include Arabic explanations for each concept covered.

---

## Course Sections

| Section | Topic | Lectures |
|---------|-------|----------|
| 1 | Introduction — first HTML steps in Notepad | 4–6 |
| 2 | HTML — tags, images, lists, tables, forms, media | 8–18 |
| 3 | CSS — selectors, box model, layout, positioning | 20–38 |
| 4 | DevTools, deployment, SEO, accessibility (NVDA) | 39–44 |
| 5 | HTML and CSS project — hamburger menu overlay | 45–55 (practice and notes through 48) |

---

## Section 5 practice and notes

Start with the [lecture 45 demo](code/section5/web%20site45/) to try the menu. The early practice files for lectures 46–48 have empty `menu.css` files. The [final lecture 48 project](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/web%20site48-نهائي/) includes the menu styles. To run any version locally, open its `index.html` in a browser.

- **Lecture 45** covers the CSS hamburger menu overlay. [Read the lecture 45 notes](lectures/section5/45%20web%20code%20css%20hamburger%20menu%20overlay%20notes.txt).
- **Lecture 46** sets up the project and builds the HTML structure. [View the lecture 46 files](code/section5/web%20site46/) or [read the lecture 46 notes](lectures/section5/46%20web%20code%20html%20hamburger%20menu%20notes.txt).
- **Lecture 47** introduces CSS variables and resets the browser's default spacing. [View the lecture 47 files](code/section5/web%20site47/) or [read the lecture 47 notes](lectures/section5/47%20web%20code%20css%20variables%20reset%20notes.txt).
- **Lecture 48** styles the welcome area, called the showcase. [Read the lecture 48 notes](lectures/section5/48%20web%20code.txt) and compare the versions below.

### Lecture 48 background image examples

To compare two ways to apply a colour overlay to the same local image, open `css/style.css` in the earlier and edited versions. Look for the `.showcase` and `.showcase:before` rules.

1. [My earlier version](code/section5/web%20site48%20my%20old%20code/) sets the colour on the showcase and the image on its pseudo-element. [Read the earlier code as text](lectures/section5/48%20web%20code%20my%20old%20code.txt).
2. [My edited version](code/section5/web%20site48%20edited%20code/) layers a semi-transparent gradient over the local image in one CSS declaration. [Read the edited code as text](lectures/section5/48%20web%20code%20edited%20code.txt).
3. [Ahmed Sami's version](code/section5/web%20site48%20ahmed%20sami%20code/) loads the image from Pexels. [Read the teacher's code as text](lectures/section5/48%20web%20code%20ahmed%20sami%20code.txt).
4. [Local photo example](code/section5/web%20site48%20the%20photo%20mfrom%20my%20PC/) uses the bundled `img/showcase.jpg`.
5. [Online photo and separate overlay](code/section5/web%20site48%20tested%20from%20%20claude%20AI/) places the image on the showcase and the colour on its pseudo-element.
6. [Photo from net example](code/section5/web%20site48%20photo%20from%20net/) references a local `img/showcase.jpg` that is missing from this folder. Use the local photo example above to see the image.

---

## Lecture 48 project and troubleshooting

The [lecture 48 test folder](code/section5/web%20site%2048%20test/) brings together the project versions, notes on the background image and supporting files.

### Try the final version

1. Open the [final project's index.html](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/web%20site48-نهائي/index.html) in a browser from your local copy. No build step is needed.
2. Press Tab to focus the first checkbox. It has no text label, so a screen reader may announce only its role and state. Press Space to open the menu and Space again to close it.
3. Read [menu.css](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/web%20site48-نهائي/css/menu.css) to see how the checkbox controls the menu. Read [style.css](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/web%20site48-نهائي/css/style.css) to see how the gradient and local photo form the background.

### Compare the project files

- [Project versions and teacher's reference code](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/) include both local and online image examples.
- [Background image report in Arabic](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/web%20site48/تقرير-حل-مشكلة-الصورة.md) explains the changes shown in the [browser screenshot](code/section5/web%20site%2048%20test/01-مشاريع-المحاضرة-48/web%20site48/_verify_screenshot.png).
- [Three code samples with Arabic comments](code/section5/web%20site%2048%20test/03-تقارير-وملاحظات/محاضرة-48-مقارنة-الأكواد/) compare my earlier CSS, my revised CSS and the teacher's CSS.
- [Reports and notes](code/section5/web%20site%2048%20test/03-تقارير-وملاحظات/) include a Markdown explanation, a Word report and a Node.js script for generating the report.
- [Wallpaper files](code/section5/web%20site%2048%20test/04-صور-وخلفيات/) are available in PNG and SVG formats.

## How to Use

1. Open the note file in `lectures/sectionN/` for the lecture you are studying.
2. Open the matching practice file in `code/sectionN/` in your editor or browser.
3. Compare with the teacher's original files in `web code/` when needed.

---

## Accessibility Note

This README and all files in `lectures/` are structured for screen reader use (NVDA, VoiceOver, TalkBack, Orca).
