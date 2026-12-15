# Maswali ya uhandisi · Engineering review

**Hatua 3 × maeneo 9 = maswali 27.** Chagua yanayobadili uamuzi. AI ijibu kwa ushahidi uliopo na ikueleze pale unapohitajika kuamua. Huhitaji kujaza dodoso.

**3 stages × 9 areas = 27 questions.** Pick the ones that affect a decision. Have the assistant use available evidence and flag decisions that need you. You can start before answering every question.

## Kabla ya kujenga · Before building

| # | Eneo / Area | Kiswahili | English |
| --- | --- | --- | --- |
| 01 | Dira / Vision | Mtu gani anataka kufanya kazi gani, na matokeo gani yatamridhisha? | Who needs to do what, and what visible outcome counts as success? |
| 02 | Muundo / Architecture | Taarifa zitatoka wapi, zitapitia hatua zipi na nakala gani itaaminika? | Where will data enter, which steps will transform it and which copy is authoritative? |
| 03 | Ufikivu / Accessibility | Mtumiaji atakamilishaje kazi kwa simu ndogo, kibodi au kisoma skrini? | How will someone complete the task on a small phone, with a keyboard or a screen reader? |
| 04 | Usalama na faragha / Security and privacy | Taarifa zipi ni lazima, nani ataziona na zitafutwa lini? | Which data is essential, who may see it and when will it be deleted? |
| 05 | Uthabiti / Reliability | Nini kinapaswa kubaki salama umeme au intaneti ikikatika? | What must survive a power or network interruption? |
| 06 | Majukumu / Roles | Nani anaweza kuunda, kuidhinisha, kusahihisha au kutoa nakala ya rekodi? | Who may create, approve, correct or export a record? |
| 07 | Vipimo / Tests | Ni mifano ipi yenye majibu yanayojulikana itapima hali ya kawaida, mpaka na kosa? | Which known answers cover a normal case, a boundary and a mistake? |
| 08 | Utoaji / Delivery | Ni toleo gani dogo linaweza kutumika ndani ya muda, bajeti na vifaa vilivyopo? | What useful first release fits the deadline, budget and available devices? |
| 09 | Matunzo / Maintenance | Nani atasimamia gharama, masasisho na msaada baada ya kukabidhiwa? | Who will own costs, updates and support after handoff? |

## Wakati wa kujenga · During development

| # | Eneo / Area | Kiswahili | English |
| --- | --- | --- | --- |
| 10 | Dira / Vision | Je, mtu anaweza kufikia matokeo yaliyokubaliwa bila hatua zisizo lazima? | Can someone reach the agreed outcome without unnecessary steps? |
| 11 | Muundo / Architecture | Ni sehemu gani moja inatekeleza kanuni muhimu kwa kila njia ya kuingiza data? | Where does one implementation enforce the core rule across every input path? |
| 12 | Ufikivu / Accessibility | Je, mtu anaweza kutambua sehemu iliyochaguliwa na kusahihisha kosa bila kupoteza alichoandika? | Can someone see keyboard focus and correct a labeled error without losing other entries? |
| 13 | Usalama na faragha / Security and privacy | Data batili inakataliwa wapi na siri zinalindwaje kwenye rekodi za matukio? | Where is invalid input rejected and how are secrets kept out of logs? |
| 14 | Uthabiti / Reliability | Je, kubonyeza mara mbili au kujaribu tena baada ya kupoteza jibu kunarudia athari? | Can a double tap or retry after a lost response duplicate an effect? |
| 15 | Majukumu / Roles | Huduma inayohifadhi data inakataaje kitendo kisichoidhinishwa hata bila kutumia fomu? | How does the service reject an unauthorized operation even when the form is bypassed? |
| 16 | Vipimo / Tests | Ni kipimo gani kinaonyesha hitilafu kabla ya marekebisho na kufaulu baada yake? | Which test exposes the defect before the fix and passes afterward? |
| 17 | Utoaji / Delivery | Je, nakala safi inaanza kwa kufuata mwongozo pekee, bila kutegemea mipangilio binafsi? | Does a fresh copy run from the instructions alone without personal configuration? |
| 18 | Matunzo / Maintenance | Kanuni ikibadilika, faili zipi za msimbo, vipimo na maelezo zinahitaji kubadilika pamoja? | Which code, tests and instructions must change together when a rule changes? |

## Baada ya kujenga · After building

| # | Eneo / Area | Kiswahili | English |
| --- | --- | --- | --- |
| 19 | Dira / Vision | Ni ushahidi gani unaonyesha mtumiaji amefanya kazi mwenyewe mara ya pili? | What evidence shows the user could repeat the task independently? |
| 20 | Muundo / Architecture | Ukifungua tena matokeo yaliyohifadhiwa, yanalingana na chanzo chake kwa vipimo na thamani? | When reopened, do saved results agree with the source in both units and values? |
| 21 | Ufikivu / Accessibility | Nini kilitokea ulipoongeza ukubwa wa maandishi, kubadili lugha au kutumia kibodi pekee? | What happened with larger text, another language or keyboard-only navigation? |
| 22 | Usalama na faragha / Security and privacy | Je, nakala inayotolewa ina taarifa zilizoidhinishwa pekee, na ufutaji umehakikiwaje? | Does the export contain only approved data, and how was deletion verified? |
| 23 | Uthabiti / Reliability | Uliporejesha nakala ya akiba mahali salama pa majaribio, ni rekodi zipi zilipona? | Which records survived a backup restore in an isolated test location? |
| 24 | Majukumu / Roles | Baada ya kuondoa ruhusa ya majaribio, je, akaunti hiyo bado inaweza kusoma au kubadili data? | After revoking a test permission, can that account still read or change data? |
| 25 | Vipimo / Tests | Ni vipimo gani vilifaulu au kushindwa kwenye toleo hili na vipi havikufanywa? | Which checks passed, failed or went unrun on this build? |
| 26 | Utoaji / Delivery | Toleo na hadhira lengwa vimethibitishwaje, na utarudishaje toleo la awali tatizo likitokea? | How did you verify the version and audience, and how would you roll back a bad release? |
| 27 | Matunzo / Maintenance | Ni dalili gani itaonyesha tatizo mapema, nani atalishughulikia na lini? | What early warning will reveal a problem, who will respond and when? |

## Mfano wa uamuzi · Worked decision

**Kiswahili.** Muuza fulana anahitaji kukadiria bei kabla ya kuchukua oda. Tumia shilingi nzima na uhesabu kwenye kifaa. Kukosa intaneti hakuzuii hesabu. Ukifungua upya utaanza na mfano. Kwa rekodi za kudumu, chagua kwanza mahali pa kuzihifadhi na mwenye ruhusa ya kuzirekebisha.

**English.** A shirt seller needs an estimate before taking an order. Calculate in whole shillings on the device. The estimate works offline. Reloading returns to the sample. For permanent records, first decide where to keep them and who can make corrections.

| Jaribio / Check | Tarajio / Expected |
| --- | --- |
| 4 × 12,000 + 2,000 | TSh 50,000 |
| 0 × 12,000 + 2,000 | Kosa kwenye idadi, bila jumla · Quantity error, no total |
| 1 × 12,000 + 0 | TSh 12,000 |

**Baada ya jaribio** · Andika toleo, hatua, matarajio, matokeo halisi, kilichobaki na mhusika. Hifadhi nakala inayofanya kazi. Hitilafu ikitokea, linganisha na nakala hiyo na urudie kipimo.

**After a check** · Record the version, steps, expectation, observation, remaining risk and owner. Keep a working copy. If something breaks, compare against that copy and repeat the check.
