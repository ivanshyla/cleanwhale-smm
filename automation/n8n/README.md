# CleanWhale SMM+ for n8n

Use this node on a self-hosted n8n instance. From the n8n user's nodes directory (usually `~/.n8n/nodes`), run:

```sh
npm install --ignore-scripts https://github.com/ivanshyla/cleanwhale-smm/releases/download/automation-v1.0.0/n8n-nodes-cleanwhale-smm-1.0.0.tgz
```

Restart n8n, including any workers. Add a CleanWhale SMM+ API credential with the workspace key only. Test the connection. The endpoint is fixed to https://smm.cleanwhale.pl. Import [the private draft example](https://github.com/ivanshyla/cleanwhale-smm/blob/main/automation/n8n-draft.json), select the credential, run it once and check Posts for the returned ID. Each run creates a draft.

## Operations

- **List Accounts** returns one item per destination. Map `id` to Account IDs.
- **List Media** returns up to 60 assets. Use their IDs to attach media.
- **List Posts** returns up to 100 posts. Enable Drafts Only to filter.
- **Create Draft** saves a caption and optional media, accounts and first comment.
- **Schedule Post** requires destinations, confirmation and a future date with time zone.
- **Publish Now** requires destinations and confirmation. Check the returned status before reporting success.

Separate multiple IDs with commas. One input item makes one request. Preserve a single input item when posting to several accounts together. Review all IDs before enabling delivery. If approval is required, review the draft in Posts. Avoid automatic retries on writes.

For n8n Cloud, use the [HTTP templates](https://github.com/ivanshyla/cleanwhale-smm/tree/main/automation/n8n-http). The community node is distributed on GitHub and has not been verified by n8n.
