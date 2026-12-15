![I Know Nothing. Sikujua. Sasa najua.](docs/brand/banner.svg)

[English](#english) · [Anza na wazo lako](https://emmanuelmmanda.github.io/i-know-nothing-pages/) · [Jinsi ya kusakinisha](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/install)

# Kutoka sentensi moja hadi oda ya kwanza

> Nataka tovuti ya biashara yangu ya kufua ili wateja waweke oda na kufuatilia nguo zao hadi wazichukue, shati TSh 1,500 na suruali TSh 2,500.

**I Know Nothing** inaelekeza AI kujenga tovuti utakayoweza kujaribu ukiwa mteja na pia ukiwa mhudumu. Eleza kazi unayotaka kufanya kwa maneno yako. Unaweza kuanza hata kama hujui programu gani utatumia.

**[Pakua i-know-nothing-plugin.zip](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-plugin.zip)** · [Soma maelekezo ya AI](skills/i-know-nothing/SKILL.md)

## Jaribu upande wa mteja na wa mhudumu

| Ukiwa… | Fanya hivi | Hakiki |
| --- | --- | --- |
| Mteja | Jisajili. Chagua mashati mawili na suruali moja, weka siku ya kuleta nguo na uthibitishe oda. | Uone namba ya oda na jumla ya **TSh 5,500**. |
| Mhudumu | Tafuta oda hiyo. Rekodi malipo ya awali ya TSh 2,000. Anza kazi na uweke oda tayari. | Salio ni **TSh 3,500**. Mfumo uzuie kukabidhi nguo kabla ya mteja kumaliza kulipa. |
| Mteja anayerudi | Baada ya mhudumu kurekodi TSh 3,500 zilizobaki na kukabidhi nguo, ingia tena na ufungue oda ileile. | Uone **Imekabidhiwa**, salio la sifuri na historia ya malipo mawili. |

**Jaribu kosa pia.** Wakati salio ni TSh 3,500, jaribu kurekodi TSh 3,501. Mfumo ukatae na salio libaki vilevile. Tumia taarifa za kubuni kwa jaribio lote.

## Chagua njia moja ya kuanza

### ChatGPT

1. Pakua ZIP ya plugin hapo juu. Ukiwa kwenye ChatGPT katika kivinjari, fungua **Plugins → Add ZIP file** ikiwa chaguo hilo lipo.
2. Chagua ZIP hiyo, kagua yaliyomo na ukamilishe usakinishaji. Anza gumzo jipya na ueleze wazo lako. Ikihitajika, andika `@` kisha chagua **I Know Nothing**.
3. Utarajie kupata faili za tovuti pamoja na vipimo vyake. Kama mazingira ya gumzo hayawezi kuendesha Node.js, tumia hatua za kompyuta zilizo hapa chini.

Hii ni nakala yako binafsi. Toleo hili bado halijaorodheshwa katika saraka ya umma ya OpenAI. Ukitaka maboresho, pakua toleo jipya la ZIP na usasishe nakala yako.

### Codex

Ukitumia Codex CLI, ongeza chanzo cha plugin kisha uisakinishe.

```sh
codex plugin marketplace add EmmanuelMmanda/i-know-nothing-pages
codex plugin add i-know-nothing@ikn-studio
```

Anza kipindi kipya, eleza wazo lako, au andika `$i-know-nothing` ili kuchagua mwongozo. Ikiwa una nakala ya **Skill** tayari kwenye programu hiyo, tumia moja tu ili kuepuka marudio.

<details>
<summary>Huoni chaguo la kupakia plugin? Tumia Skill au nakili maelekezo</summary>

- **Skill pekee** · Pakua [i-know-nothing.zip](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing.zip). Kwenye ChatGPT, tumia **Plugins → Skills → Add → Upload from your computer** ikiwa ipo. Kwenye Codex, toa folda ya `i-know-nothing` na uiweke ndani ya `~/.agents/skills/`.
- **Bila kusakinisha** · Nakili [maelekezo ya Kiswahili](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-sw.md) kwenye gumzo moja au uyaweke katika **Project settings → Project instructions** kwa mazungumzo ya mradi huo. Maandishi haya yanaeleza namna ya kufanya kazi. Ili upate pia msimbo wa kutengeneza tovuti, tumia ZIP ya plugin.

</details>

## Ijaribu kwenye kompyuta yako

Zana iliyomo kwenye ZIP hutengeneza tovuti za huduma ya kufua au oda za dukani. Kwa biashara tofauti, AI inapaswa kujenga kulingana na kazi yako. Anza kwa Kiswahili au omba lugha nyingine.

<details>
<summary>Tengeneza tovuti mbili kwa wazo lilelile kwa kutumia Node.js 24</summary>

Toa faili zote za ZIP ya plugin. Fungua folda ya `skills/i-know-nothing` ndani yake. Ukiwa na Node.js 24, endesha amri hii kwenye kompyuta yako. Huhitaji kupakua vifurushi vya ziada.

```sh
node scripts/generate.mjs "Nataka tovuti ya kufua. Shati TSh 1,500 na suruali TSh 2,500." --out ./povu
```

Rudia amri hiyo upate mpangilio mwingine. Ukianza bila folda yenye jina hilo, utapata `povu` na `povu-2`. Fungua `config.json` ya kila toleo na uhakiki jina, eneo na bei. Endesha amri zifuatazo ndani ya folda ya kwanza.

```sh
node --test journeys.test.mjs
node server.mjs staff
node server.mjs
```

Unda akaunti ya mhudumu mara moja tu, kwenye kompyuta ya faragha. Hifadhi nenosiri litakaloonyeshwa kwa usalama. Usiliweke kwenye gumzo au ndani ya faili utakazoshiriki.

Fungua [tovuti ya kwanza](http://127.0.0.1:3030) kwenye kompyuta hiyo. Tumia dirisha la kawaida kwa mteja na dirisha la faragha kwa mhudumu. Jaribu hatua zilizo kwenye jedwali. Kwa toleo la pili, fungua folda yake kando, rudia majaribio na usajili wa mhudumu, kisha tumia `node server.mjs 3031` na ufungue [tovuti ya pili](http://127.0.0.1:3031). Kila toleo lina rekodi zake. Linganisha njia za kuanza oda na uhakiki jumla ileile. Tumia **Ctrl+C** kusimamisha kila seva.

</details>

**Mipaka ya toleo hili.** Tovuti huendeshwa kwenye kompyuta yako. Siku na muda aliochagua mteja ni ombi. Mhudumu hurekodi pesa alizopokea. Programu haitoi pesa kwenye akaunti. *Chapisha* hufungua dirisha la kuchapisha. Hakiki risiti kwenye printa yako. Kabla ya kupokea oda halisi, kagua ulinzi wa taarifa, urejeshaji wa akaunti na nakala rudufu. Usiweke folda ya `data/` hadharani.

## English

### One sentence, one order you can follow

> Build a laundry website where customers place orders and track them through collection, with shirts at TSh 1,500 and trousers at TSh 2,500.

**[Download i-know-nothing-plugin.zip](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-plugin.zip)** · [Open the English workshop](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/home) · [Installation guide](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/install)

I Know Nothing helps your AI turn an everyday request into a working product. Kiswahili is the default. Ask for English if you prefer it. For this example, look for a public website, customer accounts, a staff order desk, saved records and tests.

**Choose one route per tool.** On ChatGPT web, use **Plugins → Add ZIP file** if available. Select the plugin ZIP, review it and complete setup. Start a new chat with your idea. Type `@` and choose **I Know Nothing** if needed. You receive a personal copy with manual updates. This release has no public OpenAI directory listing. For Codex CLI use the [two installation commands](#codex) above and start a fresh session.

<details>
<summary>Run locally or compare two designs</summary>

If your AI already produced the project, open its folder and check the name, city and prices in `config.json`. To generate the project yourself, extract the plugin ZIP, open `skills/i-know-nothing` and use Node.js 24. No extra dependencies are required.

```sh
node scripts/generate.mjs "Build a laundry website. Shirt TSh 1,500 and trousers TSh 2,500." --out ./povu
```

Run it twice in a fresh directory to create `povu` and `povu-2` with distinct layouts and separate databases. Inside the first project, run the tests and create one staff account in a private terminal. Save the generated password privately and keep it out of chat. Start the server.

```sh
node --test journeys.test.mjs
node server.mjs staff
node server.mjs
```

Open [the local site](http://127.0.0.1:3030). For the second design use a separate terminal in its project folder. Repeat the test and staff setup there, then use `node server.mjs 3031` and open [the second site](http://127.0.0.1:3031). Stop each server with **Ctrl+C**.

</details>

**Check the outcome.** Register as a fictional customer. Place one order for two shirts and a pair of trousers. In a private window sign in as staff and find the reference. Record TSh 2,000 against the TSh 5,500 total. Try TSh 3,501 and verify the balance stays at TSh 3,500. Record the correct remainder, mark the order in progress, then ready, then collected. Sign back in as the customer. Look for the same reference, two payments and no balance due.

The generator covers laundry and shop orders. Ask the AI to build a custom workflow for other needs. Actual file creation and execution depend on the tools available in your session. The local server records requested visit times and manual payments. It opens the browser print dialog. Test physical output separately. Before serving the public, review account recovery, HTTPS, capacity and backups. Never share populated `data/` directories.

<details>
<summary>Other ways to use the method</summary>

- [Standalone skill](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing.zip) · Use **Plugins → Skills → Add → Upload from your computer** where available. In Codex, extract the skill folder into `~/.agents/skills/`. Avoid duplicate installations.
- [Copy the English instructions](https://emmanuelmmanda.github.io/i-know-nothing-pages/i-know-nothing-en.md) into a chat or a project's instructions. The text contains the method alone. The plugin ZIP also includes the generator.

</details>

## Maktaba · Library

| Kiswahili | English |
| --- | --- |
| [Maktaba](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/library) · [Mazoezi 27](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/library/examples) | [Library](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/library) · [27 exercises](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/library/examples) |
| [Kitabu cha Kiswahili](https://emmanuelmmanda.github.io/i-know-nothing-pages/guide-sw.md) | [English handbook](https://emmanuelmmanda.github.io/i-know-nothing-pages/guide-en.md) |
| [Mradi wa kuanzia wa Codex](https://emmanuelmmanda.github.io/i-know-nothing-pages/codex-sw.zip) | [General Codex starter](https://emmanuelmmanda.github.io/i-know-nothing-pages/codex-en.zip) |

<details>
<summary>Mazoezi ya ziada · More practice</summary>

[Oda za WhatsApp](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/project/orders) · [Dondoo za chuo](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/project/study) · [Barua ya shule](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/project/notice) · [Usaili](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/project/career) · [Sehemu](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/project/homework) · [Mapishi](https://emmanuelmmanda.github.io/i-know-nothing-pages/#sw/project/recipe) · [Recipe in English](https://emmanuelmmanda.github.io/i-know-nothing-pages/#en/project/recipe) · [Mfano wa bei ya fulana](https://emmanuelmmanda.github.io/i-know-nothing-pages/example/)

</details>

[Ukurasa wa mazoezi · Offline workshop](index.html)

**[Suggest one improvement](https://github.com/EmmanuelMmanda/i-know-nothing-pages/issues/new)** · Maoni ya GitHub ni ya umma. Tumia taarifa za kubuni. Keep feedback fictional and free of private records.

**Sikujua. Sasa najua.** · *I knew nothing. And now I do.*
