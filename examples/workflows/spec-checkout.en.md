---
title: "New checkout: ask first, then build"
subtitle: Interview, clickable prototypes and an estimate on one page; mark up a screen, then press Reply to send it all back
eyebrow: Requirements / synthetic data
lang: en
---

## A few questions first

```interview
multi Which platforms ship first? | Web | iOS | Android
if 1=iOS: text Oldest iOS version to support?
rank Rank by importance | Conversion | Refund speed | Build cost
rate How smooth is checkout today?
```

## Two checkout flows: click through them

```ask cards
Which checkout flow should we build?
* One-step pay | One screen fewer, higher conversion
  :::mockup
  # Cart
  Headphones × 1 · $129
  Pay now -> Done
  # Done
  Order placed
  Keep shopping -> Cart
  :::
- Review, then pay | One more screen, fewer returns
  :::mockup
  # Cart
  Headphones × 1 · $129
  Review order -> Review
  # Review
  Ship to · Seattle
  Confirm and pay -> Done
  # Done
  Order placed
  Keep shopping -> Cart
  :::
```

## Drag to see the payoff

```what-if
visits: 2000..20000 = 8400
rate: 60..90 = 74
price: 10..200 = 45
Orders = visits * rate / 100
Revenue = visits * rate / 100 * price
```
