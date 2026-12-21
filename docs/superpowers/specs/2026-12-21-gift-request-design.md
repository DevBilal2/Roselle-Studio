# Gifts inside a gift basket: design

Approved by the owner on 2026-12-21 ("yeah go").

## Why
Gift baskets sell at a fixed price (black Rs 1,499, pink Rs 2,199) and come empty.
Customers often want gifts inside. The owner does not want a priced list of extras.
They want the customer to say "yes, add gifts", and the shop then contacts the
customer to agree what goes in and the extra cost.

## What the customer sees
On a gift basket's page (product type "Gift Set" only), above Quantity:

- A tick box: "Add gifts inside this basket". Unticked at first.
- When ticked: "We'll contact you to ask what you'd like inside and the extra
  cost, before we make it." and an optional box "Anything you already have in
  mind?" (up to 300 letters).
- The price on the button does not change.
- The cart and checkout show "Gifts inside: we'll contact you" under the basket,
  with the note if one was written.
- The WhatsApp button stays for people who want to ask first.

No list of gift ideas or prices (the owner said no).

## What the shop sees
The Shopify order line for the basket carries "Gifts inside: Yes, contact the
customer" and "Gift note: ...". The order gets the tag "Confirm with customer".

## Approaches considered
1. The request travels with the order (picked): a real order at once, nothing lost.
2. Send the request to WhatsApp first, no order until agreed: customers drop off.
3. A priced list of extras: the owner does not want fixed prices for extras.

## Calls made by Claude
- A basket with gifts and the same basket without are separate cart lines.
  Adding the same basket with gifts twice joins the notes.
- The note is cut to 300 letters on the server too.
- Which product types offer it lives in `storeConfig.js` (`GIFT_PRODUCT_TYPES`).
- Old saved carts keep working (lines without a line id use the product id).

## Not covered
No local build: there is no Node on this PC. It is checked on Vercel's test
copy of the branch.
