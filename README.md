# Distral extensions

The official directory of extensions for [Distral Docs](https://distral.app):
MCP tools, importers, page event handlers and editor blocks that run in their
own service and get only the permissions a Distral admin grants.

Distral servers read [`directory.json`](directory.json) and list it under
**Extensions → Browse**. Adding an extension there fetches its manifest and adds
it switched off; an admin reviews what it asks for and turns it on.

## What's listed

| Extension | Adds | Asks for |
| --- | --- | --- |
| Starter (example) | An MCP tool and an event handler | Read pages, page events |
| OPML import (example) | An importer | Files people import |
| Bar chart (example) | An editor block | Nothing |

The three examples come from the
[SDK's examples](https://github.com/Distral-Docs/distral-app/tree/main/sdk/extension-sdk/examples)
and point at `localhost`, so run them yourself before adding them.

## Using a different directory

A server reads the directories in `EXTENSIONS_DIRECTORY_URLS` (comma-separated).
It defaults to this one; set it to `none` to list none, or to your company's own
list. A directory is a JSON file in the format of
[`schema/directory.schema.json`](schema/directory.schema.json).

## Adding your extension

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: build it with
[`@distral/extension-sdk`](https://github.com/Distral-Docs/distral-app/tree/main/sdk/extension-sdk),
serve its manifest over HTTPS, and open a pull request that adds one entry to
`directory.json`.

## How the contract works

[docs/extensions](https://github.com/Distral-Docs/distral-app/blob/main/docs/extensions/README.md)
in the Distral repository has the manifest format, permissions, events and
request shapes.

## License

[Apache-2.0](LICENSE). Each listed extension has its own license.
