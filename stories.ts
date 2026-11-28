// Data for THE WORLD, Saturday 28 November 2026.
// All visible text uses no dash character. Keep it that way on refresh:
// rewrite any hyphenated word as two words, for example long term.
// Sources and dates come from news-image-20261128-research.md.
// Regions used for the masthead count: North America, Europe, Middle
// East, East Asia, South Asia, Southeast Asia, Oceania, Africa,
// South America. That is 9 regions.

export type Sure = "OFFICIAL" | "CONFIRMED" | "REPORTED" | "CLAIM";

export interface Story {
  n: number;
  title: string;
  body: string;
  source: string;
  sure: Sure;
  date: string;
}

export const LEADS: Story[] = [
  {
    n: 1,
    title: "Storm knocks out power on US East Coast, Macy parade moves",
    body: "A powerful storm hit the US East Coast, with gusts up to 70 mph and power out for almost one million customers at the peak. The 100th Macy parade in New York moved to Saturday 28 November 2026 at 08:30 Eastern time, the first postponement in its history.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
  {
    n: 2,
    title: "Zelenskyy warns of new mass Russian strike as Trump urges Putin to pull back",
    body: "President Volodymyr Zelenskyy warned Russia is preparing a new mass strike on Ukraine in the coming days. President Donald Trump said he pressed President Vladimir Putin in talks in China to pull back.",
    source: "Al Jazeera",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
  {
    n: 3,
    title: "EU leaders fail to agree budget as 24 states back Ukraine loan",
    body: "EU leaders ended a summit with no budget deal for 2028 to 2034. Twenty four of 27 states backed a 45 billion euro loan to Ukraine for 2027, but no decision yet. Talks resume 17 and 18 December 2026.",
    source: "AP",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
];

export const ILLUSTRATED: Story[] = [
  {
    n: 4,
    title: "Hackers breach US Air Force flagship cloud platform Cloud One",
    body: "Hackers breached Cloud One, the US Air Force flagship cloud platform, three people told Reuters. It could put sensitive data at risk.",
    source: "Reuters",
    sure: "REPORTED",
    date: "27 Nov 2026",
  },
  {
    n: 5,
    title: "Trump backs Iraq leader in drive to assert state control",
    body: "Donald Trump backed Iraqi Prime Minister Ali al Zaidi and his drive to assert state authority, stop oil smuggling and bring all weapons under state control.",
    source: "Reuters",
    sure: "OFFICIAL",
    date: "27 Nov 2026",
  },
  {
    n: 6,
    title: "China tests new Taiwan landing tactic with floating bridge of civilian ships",
    body: "China is staging a weeks long amphibious landing drill, linking civilian vessels into a floating bridge about 800 metres long, about 280 km from Taiwan.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
  {
    n: 7,
    title: "New Zealand election ends in deadlock with centrist newcomer as decider",
    body: "The right wing bloc won 65 seats in a 130 seat parliament, one short of a majority. The Opportunity Party won seven seats and holds the balance of power.",
    source: "AP",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
  {
    n: 8,
    title: "Global brands shift 254 million dollars in orders from Bangladesh to India",
    body: "Fashion retailers including Zara and H and M shifted nearly a tenth of monthly orders from Bangladesh. Brands diverted about 254 million dollars, mostly to India.",
    source: "Reuters",
    sure: "REPORTED",
    date: "27 Nov 2026",
  },
  {
    n: 9,
    title: "Cyberattack forces AFP to shut its Forum content platform",
    body: "Agence France Presse was hit by a cyberattack on 26 November 2026 and took its AFP Forum platform offline. Core news production was not affected.",
    source: "AFP via Al Jazeera",
    sure: "OFFICIAL",
    date: "27 Nov 2026",
  },
  {
    n: 10,
    title: "Black Friday shoppers return to malls as essentials join gifts in carts",
    body: "Shoppers returned to malls for Black Friday after early deals and a Thanksgiving storm disrupted travel. AP reported necessities joined gifts in carts.",
    source: "AP and Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
  {
    n: 11,
    title: "India rescues 164 foreigners forced into cyber fraud in Noida",
    body: "Delhi Police rescued 164 foreign nationals from a trafficking and cyber fraud network in Noida. Police seized 355 phones, 168 computers and 174 passports.",
    source: "The Hindu BusinessLine",
    sure: "OFFICIAL",
    date: "27 Nov 2026",
  },
  {
    n: 12,
    title: "Spain votes on Sunday with housing at centre of snap election",
    body: "Spain holds a snap general election on Sunday 29 November 2026. Housing is the top issue, with a shortage of about 750,000 homes, while immigration also shapes the vote.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
  {
    n: 13,
    title: "Gaza meningitis cases surge as health system collapses",
    body: "Gaza health officials issued an epidemic alert after meningitis cases rose sharply, with 413 cases to 31 October 2026 and 15 deaths since the start of the year.",
    source: "Anadolu, citing UN OCHA",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
  },
];

export const BRIEFS: Story[] = [
  { n: 14, title: "Russian sabotage in Europe rises 16 percent, IISS says", body: "Arson and explosive attacks roughly doubled in the year to September 2026; Poland faced 24 percent of the activity.", source: "Reuters", sure: "CONFIRMED", date: "27 Nov 2026" },
  { n: 15, title: "UK net migration falls to 77,000, lowest since 1997", body: "About 738,000 people arrived and 661,000 left in the year to June 2026, the Office for National Statistics said.", source: "BBC and ONS", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 16, title: "UK benefits department takes systems offline after cyber incident", body: "Pensions, universal credit and disability payment applications went offline; regular payments were not affected.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 17, title: "Depardieu ordered to stand trial over rape allegation from 2018", body: "A Paris appeals court ordered French actor Gerard Depardieu, 77, to stand trial; he denies the allegation.", source: "Reuters", sure: "CONFIRMED", date: "27 Nov 2026" },
  { n: 18, title: "Suspected militants kill 13 soldiers in Niger", body: "Thirteen soldiers were killed and 20 wounded in an attack on a National Guard post in Sanam on 26 November 2026.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 19, title: "Uganda to withdraw troops from Lubero town in DR Congo", body: "Uganda said its forces will start withdrawing within two weeks, handing security to Congolese forces.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 20, title: "Guinea Bissau military rulers delay return to civilian rule until 2028", body: "Military rulers delayed the return to civilian rule until 2028, BBC News reported on 27 November 2026.", source: "BBC News", sure: "CONFIRMED", date: "27 Nov 2026" },
  { n: 21, title: "South Korea repatriates six North Koreans from drifting boat", body: "Six North Koreans were repatriated by sea on 27 November 2026; a seventh crew member chose to remain.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 22, title: "China industrial profits rise 20.1 percent in October", body: "High tech manufacturing profits rose 50.9 percent, the National Bureau of Statistics said.", source: "Reuters and NBS", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 23, title: "Asian shares steady after bruising month as Brent oil rises", body: "Brent crude slipped 0.4 percent on Friday to 96.14 dollars a barrel but was up 3.9 percent for the week.", source: "Reuters", sure: "CONFIRMED", date: "27 Nov 2026" },
  { n: 24, title: "Indonesian police arrest three over alleged share manipulation", body: "Three people were arrested for allegedly manipulating shares of Dian Swastatika Sentosa, police said.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 25, title: "Trump calls GDP figures fake and demands investigation", body: "President Donald Trump accused his Commerce Department of issuing incorrect growth figures before the midterm elections.", source: "AP", sure: "CLAIM", date: "27 Nov 2026" },
  { n: 26, title: "Jennifer Barreto of Puerto Rico is first mother to win Miss Universe", body: "Jennifer Barreto, 27, was crowned Miss Universe 2026 in San Juan on Tuesday 24 November 2026, the first mother and first married woman to win the pageant.", source: "AP", sure: "CONFIRMED", date: "24 Nov 2026" },
  { n: 27, title: "Andy Taylor, guitarist of Duran Duran, dies at 65", body: "Andy Taylor, original guitarist of Duran Duran, died at home on Monday 23 November 2026 after a long battle with prostate cancer. His family and bandmates announced the death on Wednesday 25 November 2026.", source: "AP", sure: "CONFIRMED", date: "25 Nov 2026" },
  { n: 28, title: "Venezuela to scrap law that bars opposition from public office", body: "Venezuela will repeal the Simon Bolivar Law that bars opposition figures who backed foreign sanctions from office.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 29, title: "Ex Kenyan governor jailed for 25 years over murder of pregnant student", body: "Former Migori governor Okoth Obado was jailed for the murder of Sharon Otieno, seven months pregnant when killed in 2018.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 30, title: "Australia sanctions two people over antisemitic attacks blamed on Iran", body: "Australia placed counterterrorism financing sanctions on two people it said orchestrated arson attacks in 2024.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 31, title: "Argentina bars central bank from printing money to fund government", body: "Argentina Congress voted 141 to 0, with 99 abstentions, to bar the central bank from printing money to pay government bills and to make preserving the value of the peso its primary mission.", source: "AP", sure: "CONFIRMED", date: "26 Nov 2026" },
  { n: 32, title: "Fury cleared to fight Joshua in December after medical checks", body: "Tyson Fury was medically cleared to fight Anthony Joshua in Cardiff on 11 December 2026.", source: "BBC Sport", sure: "OFFICIAL", date: "27 Nov 2026" },
  { n: 33, title: "England outclass Australia again to take T20 series lead", body: "England beat Australia by seven wickets in the third T20 at the Gabba; Australia made 108, England reached 93 for three.", source: "BBC Sport", sure: "CONFIRMED", date: "27 Nov 2026" },
  { n: 34, title: "Clashes mar European games as Macron condemns violence in Marseille", body: "Violent clashes marred several European football matches on 26 November 2026, BBC News reported.", source: "BBC News", sure: "CONFIRMED", date: "27 Nov 2026" },
  { n: 35, title: "NHS warns of horrible spike in flu as hospital admissions surge", body: "Flu hospital admissions in England rose almost 80 percent in a week to 9.0 per 100,000 people, the highest for this time of year since before the pandemic.", source: "BBC and UKHSA", sure: "OFFICIAL", date: "27 Nov 2026" },
];

export const NUMBERS: { big: string; label: string }[] = [
  { big: "980,000", label: "customers without power at storm peak" },
  { big: "$254m", label: "fashion orders shifted, mostly to India" },
  { big: "$400m", label: "production losses in Bangladesh" },
  { big: "77,000", label: "UK net migration, year to June 2026" },
  { big: "20.1%", label: "China industrial profits, October" },
  { big: "$96.14", label: "Brent crude per barrel, up 3.9% weekly" },
];

export const TIMELINE: { time: string; text: string }[] = [
  { time: "00:30", text: "26 Nov, AFP cyberattack starts, Forum offline" },
  { time: "02:22", text: "27 Nov, Zelenskyy warns of new mass Russian strike" },
  { time: "05:04", text: "27 Nov, NZ final count, right bloc 65, one short" },
  { time: "06:09", text: "27 Nov, EU summit ends, no budget or loan deal" },
  { time: "10:42", text: "27 Nov, drone wave, 155 drones, 110 down" },
  { time: "11:12", text: "27 Nov, Cloud One breach of US Air Force cloud" },
  { time: "20:32", text: "27 Nov, AFP Forum still offline" },
];

export const DATE_CHECK_EXCLUDED: string[] = [
  "FCC lets SpaceX deploy 1 million satellites, 25 Nov, old news now",
  "Egypt tanker explosion kills 31 in Cairo, 25 Nov, old news now",
  "Pablo Hernandez de Cos chosen as next ECB president, 26 Nov",
  "FedEx plane overruns runway at Miami airport, 25 Nov",
];

export const DATE_CHECK_NOT_YET: string[] = [
  "Spain general election, Sunday 29 Nov, polls 09:00 to 20:00 local",
  "Macy parade in New York, Saturday 28 Nov, 08:30 Eastern, not yet held",
  "OPEC plus ministers meet in Vienna, Sunday 29 Nov, no decision yet",
  "No Russia Ukraine peace deal yet, Trump sees a strong possibility",
];

export const TOTAL_STORIES = 35;
export const REGION_COUNT = 9;
export const REGIONS = "North America, Europe, Middle East, East Asia, South Asia, Southeast Asia, Oceania, Africa, South America";
