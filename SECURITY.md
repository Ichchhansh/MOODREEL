# Security and privacy notes

## TMDB API key

The optional TMDB key is held in JavaScript memory for the current browser session. New preference saves do not persist the key in local storage, and older saved profiles are migrated to remove a previously stored key.

The browser still needs to send the key to TMDB for live requests. A visitor can inspect their own key in browser developer tools and network requests. This is suitable for a personal/demo client, not a way to keep a shared production secret.

For a public multi-user deployment, put TMDB requests behind a server-side proxy, keep the key in server-side environment configuration, and apply rate limits and abuse controls. Never commit a real key to this repository.

## User preferences

Moodreel stores taste preferences locally in the visitor's browser. Clearing site data removes those preferences. Do not enter sensitive personal information.

## Reporting

Do not include API keys or other secrets in bug reports or screenshots. Rotate a key immediately if it is accidentally committed or shared.
