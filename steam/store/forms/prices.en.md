# Price

**$4.99, with 10% off for the first 14 days.** Let Steam fill in the other currencies and lower seven of them by hand. Where to type it, and which seven, is written below.

---

## Why $4.99

- The closest game in size and mood costs $4.99 and has more than 16,000 reviews, 96% of them good.
- Seven similar games cost between $2.99 and $15.99 at full price (`../page/fields.en.md`, section 5). Nobody knows us yet, so we stay at the lower end.
- $4.99 leaves room for 20 to 40% in the big sales without going under $2.99.

## What a player gets for it

One run takes about half an hour. That is our estimate, from robots that take as long for every card as a person does. Nobody has timed it with real players yet.

| Runs | Play time | Price of one hour |
|---|---|---|
| 1 | about 30 minutes | the whole $4.99 |
| 5 | about 2 and a half hours | $2.00 |
| 10 | about 5 hours | $1.00 |
| 15 | about 7 and a half hours | $0.67 |

Is there enough in it for 15 runs? On 28 December six robots, programs that play the game by themselves, played 15 runs each. They start without a clue, get better, and go for the deeds that are still open. In more than 8 of 10 runs they got something new: a lamp, a trick, a string, a tariff or an ending. At the end they had done a little more than 30 of the 40 deeds and seen 5 of the 14 endings. They were robots, not people. Whoever builds the game can repeat it: `node tools/run/career.ts 6 learner aims runs=15`.

Steam gives the money back when somebody has played less than two hours and asks within 14 days. Two hours are about four runs. So the first four runs have to bring something new every time. Ask your testers exactly that. If they stop after two or three runs and say they have seen it all, think about $3.99.

## Where to type it

1. On the landing page of the game in Steamworks: "Adjust pricing". If the link is not there: "All Associated Packages, DLC, Demos And Tools" > the store package > pricing.
2. US price: 4.99. Then let Steam fill in the other currencies. It offers three ways to do it. Take **Multi-variable conversion**.
3. Change the seven numbers below.
4. Submit. Valve looks at it, usually within one or two working days.
5. An email tells you when it is approved. If the page then asks you to **publish** the price, do it. Without that, the point stays open on Steam's own checklist.
6. Launch discount: right below the release date, **before** the release. 10%, 14 days. Afterwards it is too late.

A currency without a price means that nobody there can buy the game. Never leave one empty.

## Regional prices

"Usual" is what 24 or 25 of the 30 newest games for $4.99 charge, so it is almost certainly Valve's suggestion. "Similar game" is the closest one to ours. Both were read on the public pages on 28 December 2026.

| Currency | Usual | Similar game | Our price |
|---|---|---|---|
| Mexico, MXN | 66.99 | 46.99 | **49.99** |
| Colombia, COP | 12,999 | 6,999 | **7,900** |
| Chile, CLP | 3,299 | 2,099 | **2,300** |
| Peru, PEN | 12.49 | 8.49 | **8.99** |
| Uruguay, UYU | 169 | 129 | **129** |
| Costa Rica, CRC | 2,450 | 1,600 | **1,600** |
| Poland, PLN | 20.49 | 10.99 | **14.99** |
| Argentina, Bolivia, Ecuador, Paraguay, Venezuela, Central America without Costa Rica (US dollars, own price group) | 2.99 | 2.99 | 2.99 |
| Brazil, BRL | 17.99 | 12.49 | 17.99; lower it if the game ever speaks Portuguese |
| Euro, EUR | 4.89 | 3.59 | 4.89 |
| United Kingdom, GBP | 4.19 | 3.39 | 4.19 |
| Japan, JPY | 705 | 666 | Valve's suggestion |
| China, CNY | 19 | 15 | Valve's suggestion |
| Everything else | | | Valve's suggestion |

Why lower in Latin America: the game speaks the way people speak there, and a price that hurts sells nothing. Why lower in Poland: the suggestion is as high as in Germany, and the similar game asks for half. If a field refuses a number, take the nearest one it accepts.

## What you keep

- About **$2.27 to $2.97 per copy** at full price, $2.04 to $2.67 with 10% off. Valve keeps 30%, then refunds, sales tax and cheaper countries come off. This is an estimate, before your own taxes.
- The $100 fee comes back once the game has taken in $1,000. That is 201 copies at $4.99, and more in practice: refunds do not count, and a copy sold for less counts for less.
- Valve pays at the end of the following month, once at least $100 is waiting, in US dollars.

## Tax in the USA

Valve must keep a part of the money from sales **to customers in the USA**. How much depends on where you pay your taxes and on the tax form (W-8BEN for people outside the USA). Your own tax number is needed for the lower rates.

| You pay taxes in | Kept from US sales |
|---|---|
| Spain, Canada | 0% |
| Mexico, Chile, Venezuela | 10% |
| Argentina, Bolivia, Brazil, Colombia, Costa Rica, Dominican Republic, Ecuador, Guatemala, Panama, Paraguay, Peru, Uruguay | 30% (no tax treaty) |

Source: IRS Tax Treaty Table 1, column for copyrights and software. The table offered today is dated May 2023. Treaties change. The Steam form shows your real rate at the end. This is not tax advice. Twenty minutes with an accountant is worth it, also for the tax in your own country.

## Discounts after the launch

- Leave the price alone for the first 30 days. If you ever raise it, there can be no discount for 30 days after that.
- The next discount of your own: at the earliest 30 days after the launch discount has ended.
- The big seasonal sales ignore that waiting time. But no game gets into a sale during its first 30 days.
- With 20% or more, Steam emails the people who have the game on their wishlist. With less, it sends nothing.
- First big sale: 20%. Keep 50% for the second year.
