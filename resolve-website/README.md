# Resolve website prototype

## Run locally
1. Extract the ZIP folder.
2. Open `index.html` in a modern browser. For the best development experience, open the folder in VS Code and use the Live Server extension.
3. All pages share `style.css` and `script.js`.

## Pages
- `index.html` — homepage
- `diagnostic.html` — four-step diagnostic wizard
- `solutions.html` — searchable, expandable troubleshooting library
- `portfolio.html` — Resolve portfolio / approach
- `subscriptions.html` — proposed Essential, Resolve Plus and Resolve Pro tiers
- `faqs.html` — General, Technical FAQs and Using Resolve tabs
- `history.html` — local diagnostic history with status filters
- `shop.html` — product showcase, filters and demo bag

## Prototype notes
- Diagnostic records, issue status changes and the demo shopping bag use browser `localStorage`.
- The diagnostic engine uses simple rule-based suggestions. It is not a connected AI model and does not provide a verified technical diagnosis.
- Membership tiers and prices are proposed demo content. There is no payment processor, real subscription activation, inventory or checkout.
- The prototype uses Google Fonts; an internet connection is needed for those fonts. It remains usable with fallback fonts.
