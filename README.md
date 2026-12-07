# Quote Space — Quote Generator with API Integration

A responsive quote generator based on the provided Figma reference. The interface uses a soft sage-green, teal, and warm-ivory gradient, a centered glass-style quote card, and a compact mobile layout.

## Features

- **Live API integration:** loads quotes and authors from the DummyJSON Quotes API (`https://dummyjson.com/quotes?limit=0`).
- **Random quote:** the dice button loads another random quote.
- **Same-author quotes:** click the author area to load another quote by that author while keeping the author unchanged.
- **One-click copy:** click the quote card (or a saved quote) to copy the quote and author.
- **Quote categories:** every quote receives a topic label such as Motivation, Happiness, Wisdom, Love, or Life, inferred from its text.
- **Saved collection:** use the bookmark icon or the hamburger menu to save, view, copy, and remove quotes.
- **Persistent storage:** saved quotes stay in the browser using `localStorage`.
- **Responsive design:** desktop and mobile layouts.
- **Offline fallback:** if the API is unavailable, the app uses a small built-in set of quotes.

## Project files

- `index.html` — page structure and controls.
- `style.css` — gradient background, glass card, drawer, and responsive styling.
- `script.js` — API requests, quote selection, copy, saved quotes, and local storage.

## Installation and launch

1. Download and extract the ZIP archive.
2. Open the project folder in Visual Studio Code.
3. Run `index.html` with the **Live Server** extension, or open it in a modern browser.
4. Keep an internet connection enabled for live API quotes and Google Fonts.

The Clipboard API works best on `localhost` (Live Server) or HTTPS. If the API cannot be reached, the site automatically switches to the included offline quotes.

## API

The project uses the public DummyJSON Quotes endpoint:

`GET https://dummyjson.com/quotes?limit=0`

The response contains quote objects with `id`, `quote`, and `author`. The app loads the collection once and chooses random entries in the browser. Author selection filters the loaded API collection by the current author.

## Customization

- Change the gradient and colors in `style.css` (`body`, `--violet`, and card styles).
- Change the API endpoint or fallback quotes at the top of `script.js`.
- Saved quotes are stored in browser local storage under `quoteSpaceSaved`.
