# SubTrack · Subscription tracker

[Try the English demo](https://subtrack.vankata034.chatgpt.site/?lang=en&demo=1) · [Current source](subtrack-sites/) · [Automated tests](subtrack-sites/tests/app.test.mjs)

Track recurring costs, see which payments are due soon and test how cancelling a plan changes your monthly total. The demo uses browser storage and sends no email. No account is required.

![SubTrack demo with two subscriptions and a monthly total](docs/preview.webp)

## Try a test case

1. Note the monthly total and the number of active plans.
2. Add a monthly subscription for €10. The total should rise by €10 and the count by one.
3. Deactivate the plan. Both figures should return to their starting values.
4. Reload the page to check that the change persists in the same browser.

## Implementation and tests

The [current application](subtrack-sites/) separates subscription calculations from the browser interface and the server-side worker. SQL migrations track database changes. The Node.js tests cover billing periods, storage failures, account isolation and reminder processing.

Run the suite from the repository root with a recent version of Node.js.

```sh
cd subtrack-sites
node --test tests/app.test.mjs
```

For a local demo, run `python -m http.server 8000 --directory public` from inside `subtrack-sites` and open [demo mode](http://localhost:8000/?lang=en&demo=1). Account features require a configured backend.

## Repository layout

The deployed version lives in **`subtrack-sites/`**. The root-level worker and its configuration belong to the earlier Cloudflare version. See [the original setup guide](docs/legacy-setup.md) for that version.
