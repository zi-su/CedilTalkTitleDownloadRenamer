# Talk Title Download Renamer

Chrome/Chromium Manifest V3 extension that renames lecture-material downloads to the page's main heading (falling back to the document title), while preserving the downloaded file extension.

## Install

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select this `extension` folder.
4. Reload the lecture page, then download its material.

The title is sanitized for Windows filenames. If a file with the same name already exists, Chrome adds a number suffix.
