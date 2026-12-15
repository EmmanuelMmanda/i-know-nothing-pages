![I Know Nothing. Sikujua. Sasa najua.](docs/brand/banner.svg)

[English](#english) · [Mifano ya mawazo](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/examples) · [Jinsi ya kutumia](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/help)

# Una wazo. Utamwambiaje AI?

**I Know Nothing** hukusaidia kuandika maelekezo ya kina kwa AI (*prompt*). Eleza unachotaka kwa maneno yako. Soma maelekezo utakayopata, yarekebishe ukipenda, kisha yanakili na uyabandike kwenye gumzo la AI unayoitumia.

**[Andika wazo lako](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/home)**

Huhitaji akaunti wala kusakinisha chochote hapa. Tovuti hutayarisha maandishi kwenye kifaa chako. Wewe ndiye unayeamua utume nini na kwa nani.

## Mfano wa mwenye duka

**Wazo lako**

> Napokea oda kwa WhatsApp. Wateja hunilipa kidogo kidogo. Nataka mfumo wa kufuatilia madeni na kuchapisha risiti.

**Ongeza maelezo yanayokuhusu**

> Ninatumia simu. Kwa majaribio tumia oda ya TSh 50,000 na malipo ya awali ya TSh 20,000.

**Mfano wa maelekezo baada ya kuyahariri**

> Nijengee mfumo nitakaotumia dukani kwenye simu. Nikiweka oda, niweze kurekodi kila malipo, kuona salio na kuchapisha risiti. Nikifungua tena oda, nione historia yake yote.
>
> Tumia oda ya mfano ya TSh 50,000. Nikirekodi TSh 20,000, salio liwe TSh 30,000. Nikibonyeza kitufe cha kuhifadhi mara mbili, malipo yahesabiwe mara moja tu. Nionyeshe ulivyojaribu na sehemu ambazo bado zinahitaji kujaribiwa.

**Ukijaribu mfumo na kugundua tatizo, lieleze kwa maneno yako**

> Salio ni sahihi, lakini nikifungua tena oda sioni malipo ya awali.

Rudi kwenye [maelekezo yako](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/idea). Eleza kilichotokea. Nakili maelekezo mapya na uyabandike kwenye gumzo lilelile. Hivyo unaweza kuomba AI isahihishe kasoro bila kuanza upya.

**Jaribu kwa kazi yako.** Mwanafunzi anaweza kuomba maswali kutoka kwenye dondoo zake. Mzazi anaweza kupanga gharama za shule kwa tarehe za malipo. Anza na unachohitaji na ueleze jinsi utakavyojua umefanikiwa.

## English

**I Know Nothing turns your idea into a detailed prompt for the AI you choose.** Write one sentence. Add who it’s for and any constraints if they matter. Read the prompt, edit it and paste it into your AI chat.

**[Start with your idea](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/home)** · [Browse examples](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/examples) · [How it works](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/help)

| When | What to write |
| --- | --- |
| Your idea | “Customers pay for shop orders in instalments. I need to track balances and print receipts.” |
| An example of a useful instruction | “Build a phone-friendly order book. Record TSh 20,000 against a TSh 50,000 order. Check that the TSh 30,000 balance and payment history survive reopening. Show the test and identify anything you couldn’t verify.” |
| After trying the result | “The balance is right, but earlier payments disappear when I reopen the order.” |

[Return to your prompt](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/idea), describe what you observed and copy the follow-up into the same AI chat. Try the failing step again. You can use the same approach for a study plan, a family budget or a new website.

**Faragha · Privacy** — Ondoa majina, namba za simu na siri kabla ya kushiriki. The page prepares text in your browser without signing you in or calling an AI. Your chosen AI service processes what you send under its own policies. [Soma zaidi · Read more](https://emmanuelmmanda.github.io/i-know-nothing-pages/privacy.html)

## Ukiamua kusakinisha · Optional installation

<details>
<summary>Tumia mwongozo kwenye ChatGPT au Codex · Use the guide in ChatGPT or Codex</summary>

[Maelekezo ya Kiswahili](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/install) · [English setup](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/install) · [i-know-nothing-plugin.zip](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-plugin.zip)

**ChatGPT** — Ukiona **Plugins → Add ZIP file** kwenye kivinjari, chagua faili la plugin, likague kisha ukamilishe usakinishaji. Fungua gumzo jipya na ueleze wazo lako. Ikihitajika, andika `@` na uchague **I Know Nothing**.

On ChatGPT web, use **Plugins → Add ZIP file** where available. Select the plugin ZIP, review it and confirm. Start a new chat with your idea. Type `@` and select **I Know Nothing** if needed. Personal imports require manual updates. This download does not establish a public OpenAI listing.

**Codex CLI**

```sh
codex plugin marketplace add EmmanuelMmanda/i-know-nothing-pages
codex plugin add i-know-nothing@ikn-studio
```

Anza kipindi kipya. Start a new session and use `$i-know-nothing` to select the guide if needed.

**Njia nyingine · Alternatives** — Chagua njia moja tu. To avoid duplicates, install either the plugin or [i-know-nothing.zip](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing.zip). For the standalone skill, use **Plugins → Skills → Add → Upload from your computer** if available, or extract its folder into `~/.agents/skills/` for Codex. You can also read the [Kiswahili instructions](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-sw.md) or [English instructions](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-en.md) without installing.

</details>

<details>
<summary>Kwa wanaojenga programu · Optional code and local setup</summary>

Plugin ina msimbo wa kutengeneza tovuti za oda za dukani au za huduma ya kufua. Kwa kazi nyingine, AI itahitaji kujenga mfumo unaofaa. Kutengeneza na kuendesha faili hutegemea zana zinazopatikana kwenye gumzo lako.

Extract the plugin ZIP and open `skills/i-know-nothing`. With Node.js 24, this example generates a local laundry order site. Other workflows need custom work by the AI. Execution depends on the available tools.

```sh
node scripts/generate.mjs "Nataka tovuti ya kufua. Shati TSh 1,500 na suruali TSh 2,500." --out ./povu
cd povu
node --test journeys.test.mjs
node server.mjs staff
node server.mjs
```

Toa faili za ZIP kwenye folda tupu. Fungua `skills/i-know-nothing`. Unda akaunti ya mhudumu mara moja na uhifadhi nenosiri kwa siri. Hakiki bei na eneo katika `config.json`. Fungua [tovuti kwenye kompyuta yako](http://127.0.0.1:3030). Tumia taarifa za kubuni.

Start in a clean extraction. Create staff once in a private terminal and keep the password out of chat. Try the local site as a customer and use a private window for staff. Check that two shirts and one pair of trousers total TSh 5,500. Stop with **Ctrl+C**. Repeating the generation command from the original folder creates `povu-2` with another layout. Run the tests and staff setup there, then start it with `node server.mjs 3031`.

Mhudumu hurekodi malipo aliyopokea. The app records payments manually, takes visit requests and opens the browser print dialog. Review security, account recovery, backups and physical printing before real use. Keep populated `data/` folders private.

| Kiswahili | English |
| --- | --- |
| [Mwongozo](https://emmanuelmmanda.github.io/i-know-nothing-pages/guide-sw.md) | [Handbook](https://emmanuelmmanda.github.io/i-know-nothing-pages/guide-en.md) |
| [Faili za kuanzia za Codex](https://emmanuelmmanda.github.io/i-know-nothing-pages/codex-sw.zip) | [Codex starter files](https://emmanuelmmanda.github.io/i-know-nothing-pages/codex-en.zip) |

</details>

[Soma mwongozo wa AI · Read the AI guide](skills/i-know-nothing/SKILL.md) · [Nakili ukurasa utumie bila intaneti · Offline page](index.html)

[Toa maoni · Suggest an improvement](https://github.com/EmmanuelMmanda/i-know-nothing-pages/issues/new) — Maoni ni ya umma. Use fictional examples only.

**Sikujua. Sasa najua.** · *I knew nothing. And now I do.*
