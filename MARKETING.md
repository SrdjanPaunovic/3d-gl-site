# Instagram and Facebook ads

## Launch checklist

1. Use the Meta Pixel ID for this store from [Events Manager](https://business.facebook.com/events_manager2). Give the advertising account access to the same data source. Use only the numeric ID. Never put an access token in the browser build.
2. Add `META_PIXEL_ID` as a GitHub Actions repository **variable** under Settings → Secrets and variables → Actions → Variables. For a manual build, use `VITE_META_PIXEL_ID` in the ignored `.env.local`. The value is embedded at build time. The hosting workflow leaves PR previews disconnected.
3. Review your store's privacy notice and the Meta data source settings before enabling it. Keep automatic advanced matching and automatic event detection off if you want only the explicit events below. The Pixel can collect the page URL and browser identifiers. Keep customer names, addresses and personalized text out of links and campaign parameters.
4. Deploy the updated site with the variable set. Verify the site in [Events Manager](https://business.facebook.com/events_manager2) using Test Events. Decline first and check that there are no Meta requests. Open Cookie settings in the footer, accept, then visit the sign designer, add a sign, and start checkout. Check Purchase on a controlled order. Submitting the production form creates a real order and sends email.
5. For a sales campaign in [Ads Manager](https://adsmanager.facebook.com/), use the website as the destination, choose the store's data source and Purchase event, and select your Instagram identity and placements. Check the destination in Instagram's browser before publishing.

## Suggested landing links

- [Custom name signs](https://3dgadgetslab.com/sign?utm_source=instagram&utm_medium=paid_social&utm_campaign=name_signs&utm_content=reel_01)
- [Full shop](https://3dgadgetslab.com/shop?utm_source=instagram&utm_medium=paid_social&utm_campaign=gifts&utm_content=carousel_01)

Change the campaign and creative labels per ad. These links can also be used without a Pixel. UTM tags label traffic for analytics tools. This integration does not store those tags in orders.

## Measurement

| [Meta event](https://developers.facebook.com/documentation/meta-pixel/reference) | Store action |
| --- | --- |
| PageView | Enter a storefront page or accept tracking on that page |
| ViewContent | Open the 3D name designer |
| AddToCart | Add a catalog item or a new sign, excluding edits |
| InitiateCheckout | Open checkout with a nonempty cart |
| Purchase | Order creation succeeds, including cash on delivery. Value includes shipping in RSD. This measures orders placed, not payments collected. |

Only events after opt-in are sent. Browser blockers and declining consent reduce measured counts. There is no server-side Conversions API integration. Changing the ID or removing it requires rebuilding and deploying.

## Search and sharing

After deployment, check the homepage, shop and sign URLs in [Google Search Console](https://search.google.com/search-console) and submit [sitemap.xml](https://3dgadgetslab.com/sitemap.xml). Refresh cached previews using the [Sharing Debugger](https://developers.facebook.com/tools/debug/). Serbian is the initial language. English uses the same URLs. Product listings still load from Firebase in the browser.

Run `npm run build` and then `node --test tests/storefront.test.mjs` for a local check with a simulated Pixel.
