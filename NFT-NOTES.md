# bazaar.oseu — Digital Collectibles (next phase, not yet built)

Concept: one NFT per catalog item (24 total), cosmetic/novelty only — no
promised return, no "investment" language anywhere in the UI or copy. Think
digital trading-card version of the gag products, not a financial product.

## Guardrails to keep in any version of this
- No price-appreciation talk, no "get in early," no yield/staking claims.
- No Claude-side execution of mints or transfers — the buyer always connects
  their own wallet (MetaMask / WalletConnect) and signs their own transaction.
  Never ask a user for a seed phrase or private key.
- Smart contract code must be simple and auditable: standard ERC-721, no
  hidden owner-only mint/drain functions, no upgradeable-proxy backdoor
  unless clearly disclosed and reasoned about.
- Site copy frames these as "colecionáveis" (collectibles) explicitly, same
  irreverent tone as the rest of the catalog — e.g. "não vale nada, exceto
  pra você."

## Rough technical shape (for when we build it)
1. ERC-721 contract, 24 fixed token IDs mapped 1:1 to the product catalog.
2. Metadata (name/image/description) hosted the same way as the main site —
   self-contained, no third-party CDN dependency, consistent with the
   zero-external-resources approach already used in `index.html`.
3. A "Colecionáveis" page/section with a Connect Wallet button (read-only
   until the user explicitly initiates a mint); price shown in the chain's
   native currency, no fiat-equivalent framing that implies investment value.
4. Works the same whether reached via the `.com` mirror or the `.onion`
   address — though note MetaMask/WalletConnect flows need the regular
   internet to reach the chain, so the pure-Tor experience may need to just
   link out for the wallet step.

Nothing here is built yet — this is the brief for when you're ready to spec
it out for real.
