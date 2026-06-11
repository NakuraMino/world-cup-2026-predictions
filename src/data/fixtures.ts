// World Cup 2026 — teams and group-stage fixtures.
//
// Source: cross-verified June 2026 against the FIFA final draw (held Dec 5,
// 2025), the ESPN match schedule, and Wikipedia. 48 teams, 12 groups (A–L),
// 72 group-stage matches numbered 1–72. Knockout fixtures (matches 73–104)
// depend on group results and are added once standings are known.
//
// Easy to edit: if any team or fixture is wrong, fix it here and re-run the
// seed script (`npm run seed`).

export type Team = {
  id: string; // FIFA 3-letter code
  name: string;
  group: string; // 'A'..'L'
  flag: string;
};

export type Fixture = {
  id: number; // official match number
  date: string; // ISO date (YYYY-MM-DD)
  group: string;
  home: string; // team id
  away: string; // team id
};

export const TEAMS: Team[] = [
  // Group A
  { id: "MEX", name: "Mexico", group: "A", flag: "🇲🇽" },
  { id: "RSA", name: "South Africa", group: "A", flag: "🇿🇦" },
  { id: "KOR", name: "South Korea", group: "A", flag: "🇰🇷" },
  { id: "CZE", name: "Czechia", group: "A", flag: "🇨🇿" },
  // Group B
  { id: "CAN", name: "Canada", group: "B", flag: "🇨🇦" },
  { id: "BIH", name: "Bosnia and Herzegovina", group: "B", flag: "🇧🇦" },
  { id: "QAT", name: "Qatar", group: "B", flag: "🇶🇦" },
  { id: "SUI", name: "Switzerland", group: "B", flag: "🇨🇭" },
  // Group C
  { id: "BRA", name: "Brazil", group: "C", flag: "🇧🇷" },
  { id: "MAR", name: "Morocco", group: "C", flag: "🇲🇦" },
  { id: "HAI", name: "Haiti", group: "C", flag: "🇭🇹" },
  { id: "SCO", name: "Scotland", group: "C", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  // Group D
  { id: "USA", name: "United States", group: "D", flag: "🇺🇸" },
  { id: "PAR", name: "Paraguay", group: "D", flag: "🇵🇾" },
  { id: "AUS", name: "Australia", group: "D", flag: "🇦🇺" },
  { id: "TUR", name: "Türkiye", group: "D", flag: "🇹🇷" },
  // Group E
  { id: "GER", name: "Germany", group: "E", flag: "🇩🇪" },
  { id: "CUW", name: "Curaçao", group: "E", flag: "🇨🇼" },
  { id: "CIV", name: "Ivory Coast", group: "E", flag: "🇨🇮" },
  { id: "ECU", name: "Ecuador", group: "E", flag: "🇪🇨" },
  // Group F
  { id: "NED", name: "Netherlands", group: "F", flag: "🇳🇱" },
  { id: "JPN", name: "Japan", group: "F", flag: "🇯🇵" },
  { id: "SWE", name: "Sweden", group: "F", flag: "🇸🇪" },
  { id: "TUN", name: "Tunisia", group: "F", flag: "🇹🇳" },
  // Group G
  { id: "BEL", name: "Belgium", group: "G", flag: "🇧🇪" },
  { id: "EGY", name: "Egypt", group: "G", flag: "🇪🇬" },
  { id: "IRN", name: "Iran", group: "G", flag: "🇮🇷" },
  { id: "NZL", name: "New Zealand", group: "G", flag: "🇳🇿" },
  // Group H
  { id: "ESP", name: "Spain", group: "H", flag: "🇪🇸" },
  { id: "CPV", name: "Cape Verde", group: "H", flag: "🇨🇻" },
  { id: "KSA", name: "Saudi Arabia", group: "H", flag: "🇸🇦" },
  { id: "URU", name: "Uruguay", group: "H", flag: "🇺🇾" },
  // Group I
  { id: "FRA", name: "France", group: "I", flag: "🇫🇷" },
  { id: "SEN", name: "Senegal", group: "I", flag: "🇸🇳" },
  { id: "IRQ", name: "Iraq", group: "I", flag: "🇮🇶" },
  { id: "NOR", name: "Norway", group: "I", flag: "🇳🇴" },
  // Group J
  { id: "ARG", name: "Argentina", group: "J", flag: "🇦🇷" },
  { id: "ALG", name: "Algeria", group: "J", flag: "🇩🇿" },
  { id: "AUT", name: "Austria", group: "J", flag: "🇦🇹" },
  { id: "JOR", name: "Jordan", group: "J", flag: "🇯🇴" },
  // Group K
  { id: "POR", name: "Portugal", group: "K", flag: "🇵🇹" },
  { id: "COD", name: "DR Congo", group: "K", flag: "🇨🇩" },
  { id: "UZB", name: "Uzbekistan", group: "K", flag: "🇺🇿" },
  { id: "COL", name: "Colombia", group: "K", flag: "🇨🇴" },
  // Group L
  { id: "ENG", name: "England", group: "L", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { id: "CRO", name: "Croatia", group: "L", flag: "🇭🇷" },
  { id: "GHA", name: "Ghana", group: "L", flag: "🇬🇭" },
  { id: "PAN", name: "Panama", group: "L", flag: "🇵🇦" },
];

export const GROUP_FIXTURES: Fixture[] = [
  { id: 1, date: "2026-06-11", group: "A", home: "MEX", away: "RSA" },
  { id: 2, date: "2026-06-11", group: "A", home: "KOR", away: "CZE" },
  { id: 3, date: "2026-06-12", group: "B", home: "CAN", away: "BIH" },
  { id: 4, date: "2026-06-12", group: "D", home: "USA", away: "PAR" },
  { id: 5, date: "2026-06-13", group: "B", home: "QAT", away: "SUI" },
  { id: 6, date: "2026-06-13", group: "C", home: "BRA", away: "MAR" },
  { id: 7, date: "2026-06-13", group: "C", home: "HAI", away: "SCO" },
  { id: 8, date: "2026-06-13", group: "D", home: "AUS", away: "TUR" },
  { id: 9, date: "2026-06-14", group: "E", home: "GER", away: "CUW" },
  { id: 10, date: "2026-06-14", group: "F", home: "NED", away: "JPN" },
  { id: 11, date: "2026-06-14", group: "E", home: "CIV", away: "ECU" },
  { id: 12, date: "2026-06-14", group: "F", home: "SWE", away: "TUN" },
  { id: 13, date: "2026-06-15", group: "H", home: "ESP", away: "CPV" },
  { id: 14, date: "2026-06-15", group: "G", home: "BEL", away: "EGY" },
  { id: 15, date: "2026-06-15", group: "H", home: "KSA", away: "URU" },
  { id: 16, date: "2026-06-15", group: "G", home: "IRN", away: "NZL" },
  { id: 17, date: "2026-06-16", group: "I", home: "FRA", away: "SEN" },
  { id: 18, date: "2026-06-16", group: "I", home: "IRQ", away: "NOR" },
  { id: 19, date: "2026-06-16", group: "J", home: "ARG", away: "ALG" },
  { id: 20, date: "2026-06-16", group: "J", home: "AUT", away: "JOR" },
  { id: 21, date: "2026-06-17", group: "K", home: "POR", away: "COD" },
  { id: 22, date: "2026-06-17", group: "L", home: "ENG", away: "CRO" },
  { id: 23, date: "2026-06-17", group: "L", home: "GHA", away: "PAN" },
  { id: 24, date: "2026-06-17", group: "K", home: "UZB", away: "COL" },
  { id: 25, date: "2026-06-18", group: "A", home: "CZE", away: "RSA" },
  { id: 26, date: "2026-06-18", group: "B", home: "SUI", away: "BIH" },
  { id: 27, date: "2026-06-18", group: "B", home: "CAN", away: "QAT" },
  { id: 28, date: "2026-06-18", group: "A", home: "MEX", away: "KOR" },
  { id: 29, date: "2026-06-19", group: "D", home: "USA", away: "AUS" },
  { id: 30, date: "2026-06-19", group: "C", home: "SCO", away: "MAR" },
  { id: 31, date: "2026-06-19", group: "C", home: "BRA", away: "HAI" },
  { id: 32, date: "2026-06-19", group: "D", home: "TUR", away: "PAR" },
  { id: 33, date: "2026-06-20", group: "F", home: "NED", away: "SWE" },
  { id: 34, date: "2026-06-20", group: "E", home: "GER", away: "CIV" },
  { id: 35, date: "2026-06-20", group: "E", home: "ECU", away: "CUW" },
  { id: 36, date: "2026-06-20", group: "F", home: "TUN", away: "JPN" },
  { id: 37, date: "2026-06-21", group: "H", home: "ESP", away: "KSA" },
  { id: 38, date: "2026-06-21", group: "G", home: "BEL", away: "IRN" },
  { id: 39, date: "2026-06-21", group: "H", home: "URU", away: "CPV" },
  { id: 40, date: "2026-06-21", group: "G", home: "NZL", away: "EGY" },
  { id: 41, date: "2026-06-22", group: "J", home: "ARG", away: "AUT" },
  { id: 42, date: "2026-06-22", group: "I", home: "FRA", away: "IRQ" },
  { id: 43, date: "2026-06-22", group: "I", home: "NOR", away: "SEN" },
  { id: 44, date: "2026-06-22", group: "J", home: "JOR", away: "ALG" },
  { id: 45, date: "2026-06-23", group: "K", home: "POR", away: "UZB" },
  { id: 46, date: "2026-06-23", group: "L", home: "ENG", away: "GHA" },
  { id: 47, date: "2026-06-23", group: "L", home: "PAN", away: "CRO" },
  { id: 48, date: "2026-06-23", group: "K", home: "COL", away: "COD" },
  { id: 49, date: "2026-06-24", group: "B", home: "SUI", away: "CAN" },
  { id: 50, date: "2026-06-24", group: "B", home: "BIH", away: "QAT" },
  { id: 51, date: "2026-06-24", group: "C", home: "SCO", away: "BRA" },
  { id: 52, date: "2026-06-24", group: "C", home: "MAR", away: "HAI" },
  { id: 53, date: "2026-06-24", group: "A", home: "CZE", away: "MEX" },
  { id: 54, date: "2026-06-24", group: "A", home: "RSA", away: "KOR" },
  { id: 55, date: "2026-06-25", group: "E", home: "ECU", away: "GER" },
  { id: 56, date: "2026-06-25", group: "E", home: "CUW", away: "CIV" },
  { id: 57, date: "2026-06-25", group: "F", home: "JPN", away: "SWE" },
  { id: 58, date: "2026-06-25", group: "F", home: "TUN", away: "NED" },
  { id: 59, date: "2026-06-25", group: "D", home: "TUR", away: "USA" },
  { id: 60, date: "2026-06-25", group: "D", home: "PAR", away: "AUS" },
  { id: 61, date: "2026-06-26", group: "I", home: "NOR", away: "FRA" },
  { id: 62, date: "2026-06-26", group: "I", home: "SEN", away: "IRQ" },
  { id: 63, date: "2026-06-26", group: "H", home: "CPV", away: "KSA" },
  { id: 64, date: "2026-06-26", group: "H", home: "URU", away: "ESP" },
  { id: 65, date: "2026-06-26", group: "G", home: "EGY", away: "IRN" },
  { id: 66, date: "2026-06-26", group: "G", home: "NZL", away: "BEL" },
  { id: 67, date: "2026-06-27", group: "L", home: "PAN", away: "ENG" },
  { id: 68, date: "2026-06-27", group: "L", home: "CRO", away: "GHA" },
  { id: 69, date: "2026-06-27", group: "K", home: "COL", away: "POR" },
  { id: 70, date: "2026-06-27", group: "K", home: "COD", away: "UZB" },
  { id: 71, date: "2026-06-27", group: "J", home: "ALG", away: "AUT" },
  { id: 72, date: "2026-06-27", group: "J", home: "JOR", away: "ARG" },
];
