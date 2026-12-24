# Adding an extension to the directory

Thanks for building one. Anyone can propose an extension; a maintainer reviews
each pull request before it's listed.

## Before you open a pull request

1. **Build it** with [`@distral/extension-sdk`](https://github.com/Distral-Docs/distral-app/tree/main/sdk/extension-sdk).
   The [starter](https://github.com/Distral-Docs/distral-app/tree/main/sdk/extension-sdk/examples/starter)
   is a good place to begin.
2. **Run it somewhere stable** over HTTPS, and serve its manifest. The SDK serves
   it at `/distral-extension.json`.
3. **Try it on a Distral server:** add it from its address under Extensions, turn
   it on, grant what it asks for, and use it.
4. **Publish the source** with a README that says what the extension does, what
   each permission is for, who runs the service, what it stores, and how to
   report a problem.

## The pull request

Add one entry to the end of `extensions` in [`directory.json`](directory.json):

```json
{
  "id": "yourname.thing",
  "name": "Thing",
  "description": "One sentence on what it does for a Distral user.",
  "publisher": { "name": "Your name or company", "url": "https://example.com" },
  "version": "1.0.0",
  "manifest_url": "https://thing.example.com/distral-extension.json",
  "homepage": "https://github.com/yourname/thing",
  "permissions": ["pages:read"],
  "kinds": ["mcp_tools"]
}
```

- `id`, `version` and `permissions` must match your manifest exactly.
- `kinds` says what it adds: `templates`, `ontology`, `prompts`, `mcp_tools`,
  `importers`, `event_handlers` or `blocks`.
- Run `node scripts/validate.mjs`. The same check runs on your pull request.

## What reviewers look for

- **Least privilege.** Every permission has a reason in the README.
  `pages:write` (changing pages directly) needs a strong reason; most
  extensions can use `pages:propose`, which only suggests changes.
- **Honest description.** The entry and the manifest say what it really does,
  with no tracking it doesn't mention.
- **A real service.** The manifest loads over HTTPS, answers signed requests,
  and refuses unsigned ones (the SDK does this for you).
- **Public source** under an open-source license.
- **Someone to contact** when it breaks.

A listing isn't an endorsement or a security audit. Admins still review what
an extension asks for before they turn it on.

## Updating or removing your extension

Open a pull request that changes your entry's `version` (and anything else that
changed). New permissions are fine; Distral asks admins to grant them again. To
remove your extension, delete its entry.

Maintainers may remove an entry whose service stops answering, whose manifest
stops matching, or that misuses what admins grant it.
