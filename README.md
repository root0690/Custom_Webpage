# Root Page

A scrollable, interactive new-tab page for Brave and Google Chrome, with a computer science, robotics, software, space, and physics theme. Search goes to **https://www.google.com/search**.

Features include a dark holographic interface with optional light mode, a two-column editable website shortcut grid, a changing online science/technology quote, local weather, London/New York/Tokyo timezone abbreviations in the header, a scroll-driven 3D software-to-robotics-to-physics sequence, and MSN Money tabs for markets, crypto, and currency conversion.

## Install in Brave or Chrome

1. Open `brave://extensions` in Brave or `chrome://extensions` in Chrome.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder.
4. Open a new tab to see Root Page.

The extension only overrides the new-tab page. It requests access to the quote, weather, geocoding, favicon, and MSN Money page hosts so the online panels can load. Weather location is opt-in: enter a city, or choose **Use my current location** and grant the browser's location permission. The quote rotates on each new tab and remembers recent quote IDs locally to avoid repeats. Shortcuts and theme preference are stored in the browser profile. If MSN does not allow a page to appear in the embedded frame, use the open-link control to view that tool directly.

## Make it the startup/home page too

The extension handles new tabs. To use the same page as the page opened at browser startup, set the startup page in browser settings to this local `index.html` file. For the toolbar Home button, enable the Home button and use the same file path as its URL. Some browser builds don't allow extensions to change these settings, so configure them in Settings.
