CHARLOTTE NEWHOUSE — PORTFOLIO FIRST DRAFT

IMPORTANT: The ZIP file is a compressed folder, not a code file. Do not try to open the ZIP itself in the VS Code text editor.

HOW TO OPEN IT IN VS CODE
1. Download charlotte-portfolio-first-draft-v2.zip.
2. On Mac, double-click the ZIP in Finder to extract it.
3. You should see a folder named charlotte-portfolio-v2.
4. Open VS Code.
5. Choose File > Open Folder...
6. Select the extracted charlotte-portfolio-v2 folder.
7. In the VS Code sidebar, click index.html, style.css, or script.js to edit them.
8. To preview the website, open index.html in a browser (or use Live Server if installed).

FILES
- index.html: page structure and content
- style.css: layout, typography, colors, hover effects, responsive styling
- script.js: intro clicks, desk panning, gallery navigation, project details
- images/: artwork images

WEB DESIGN PROJECTS
The Web Design gallery supports a screenshot or a screen recording for each project.
Project titles are blue and underlined to indicate an external website link.

To add a live website URL, open script.js and find the web section in the projects object.
Example project entry:
{ title: 'A Year at The New Yorker', type: 'Web Design / Editorial', image: 'images/year-at-the-new-yorker.png', video: '', siteUrl: 'https://your-live-website-url.com', description: 'Your project description.' }
Replace the example URL with your actual URL. Until a URL is added, the title is styled like a link but will not navigate.

To use a screen recording, put the video file in the images folder and set video to its relative path, e.g. video: 'images/new-yorker-demo.mp4'. Keep the image field too; it is used as the video poster.

HOW TO VIEW
1. Open index.html in a browser.
2. Click the name three times to reveal the welcome message.
3. Click ENTER PORTFOLIO to reveal the desk.
4. Click and hold, then drag to pan around the workspace.
4. Click a paper stack to open a category gallery.
5. Click an artwork preview to open its detail panel.
6. For web projects, click the blue underlined project title to open the live site once its URL is added.

NOTES
- The opening name treatment is temporary.
- Some gallery entries reuse supplied sample artwork as placeholders.
- Fine Arts artwork has no visible project title or category label.
- The API section is a visual placeholder only; no API is connected yet.
- Contact links use direct email and social links, not an email collection form.
- Adobe Fonts can be added later in the HTML head and CSS font-family rules.
