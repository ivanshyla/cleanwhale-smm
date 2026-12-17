# CleanWhale SMM+ for Make

## Run without a custom app

Import one JSON file from `make-blueprints` into a new scenario. Choose an HTTP API Key Auth connection or create one with placement **Header**, name **Authorization**, and value **Bearer** followed by a space and your workspace API key. Keep it in the connection. These templates use the HTTP v3 module and require access to that module.

Run **accounts** first. Then run **draft** once and match the returned `post.id` in Posts. Each execution creates one draft. For dynamic captions, use Make's Create JSON module upstream to encode the text and supply its JSON output as the raw request body with `publishNow` set to false. Never concatenate unescaped text into JSON.

## Build the six-module custom app

In Make Developer Hub create a private app for CleanWhale SMM+. The JSON blocks here are editor source files, not scenario blueprints.

1. Add a Basic connection. Paste `connection/parameters.json` in Parameters and `connection/communication.json` in Communication. Supply the raw workspace key. The connection tests GET https://smm.cleanwhale.pl/api/social-accounts.
2. Paste `base.json` into the Base block. Use this same connection for all modules.
3. Add **Search** modules for `accounts`, `posts` and `media`. Add **Action** modules for `draft`, `schedule` and `publish`. Paste the corresponding Communication, Mappable Parameters and Interface JSON from each folder. Use JSON response parsing.
4. Save and install privately. Run List accounts and Create a draft first. Map IDs from this same workspace. Never enable automatic retries on post creation.
5. For Schedule or Publish, provide a non-empty account ID array and explicitly select Authorize delivery. Schedule a future time. A false confirmation sends an empty caption, which the API rejects before writing. Review approval state or delivery results in Posts.

The HTTP contracts were exercised with isolated workspaces. The Make editor and hosted execution require separate validation before review. No marketplace approval is implied.
