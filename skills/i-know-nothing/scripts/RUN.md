# Oda za dukani · Counter orders

## Anza hapa

Tumia Node.js 24. Hakiki jina, eneo na bei kwenye `config.json` kabla ya kuanza. Bei za mfano zimetumika pale ambapo hujatoa orodha yako. Tumia taarifa za kubuni. Amri hizi zinafanya kazi ndani ya folda ya tovuti iliyotengenezwa.

1. Endesha `node --test journeys.test.mjs`.
2. Endesha `node server.mjs staff` mara moja. Hifadhi jina na nenosiri linaloonyeshwa kwa faragha. Usilitume kwenye gumzo.
3. Endesha `node server.mjs`. Fungua `http://127.0.0.1:3030` kwenye kivinjari. Unda akaunti ya mteja, chagua huduma, hakiki tarehe na ujazo wa oda, kisha thibitisha.
4. Kwenye dirisha la faragha ingia kama mhudumu. Rekodi malipo uliyopokea, endeleza kazi, kabidhi na uchapishe risiti. Rudi kwenye akaunti ya mteja kuthibitisha mabadiliko.

## Local setup

Use Node.js 24. Check the catalog, name and city in `config.json`. Start with fictional data. No dependency installation is necessary. Run the tests, create a staff user once, then launch the server.

```sh
node --test journeys.test.mjs
node server.mjs staff
node server.mjs
```

Save the generated staff password privately. Sign up as a customer in one browser and sign in as staff in a separate browser profile. Set up another staff account with `node server.mjs staff clerk2 "Clerk Two"`. The default port is 3030. Use `node server.mjs 3031` for a second copy. Stop with Ctrl+C. The app keeps users, sessions, order history and payment entries in `data/shop.sqlite`. To back up, stop the app and copy the complete data directory privately. Restore to a separate copy with the server stopped. Reopen, sign in and check order totals.

## Upeo · Scope

Programu hii ni ya kutumia kwenye kompyuta yako. Malipo yanarekodiwa na mhudumu. Kuchapisha hutegemea kivinjari na printa yako.

This local application records operator-confirmed payments and opens the browser print dialog. It does not charge accounts or issue certified fiscal receipts. The schedule records a requested visit, with no capacity reservation. There is no password recovery or automated messaging. Keep the server on loopback. Before wider use, design for the real shop, review privacy and legal needs, add account recovery, HTTPS, monitoring, capacity limits, pagination, audited refunds and backup drills, then retest with staff and the intended printer. Never publish a populated data folder.
