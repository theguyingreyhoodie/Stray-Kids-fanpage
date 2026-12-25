// Everything the Stray Kids page says and shows.
// To add a group: copy this folder, change the words, photos and colours, then add it to groups/index.mjs.
// Leave out `music`, `cards` or `tour` and that section (and its link in the menu) is not built.

export default {
  slug: 'stray-kids',
  name: 'Stray Kids',
  korean: '스트레이 키즈',
  checked: '2026-12-24',
  description:
    'An unofficial Stray Kids fan page: meet the eight members, pick your bias, go through every album, pull photocards, follow the RUN IT tour and make your own STAY card.',

  // What search suggests before you type: titles of songs, members, cities or questions that are on the page.
  hints: ['Maniac', 'Felix', 'Toronto', 'What does bias mean?'],

  // One entry per chapter. Taken from the rugby shirts in the headline photo. Menus and search wear the colours
  // of `foot`, with the chosen line in the colours of `bar`. `hot` is the outline of the member you point at,
  // so it has to stand out from `act`, the outline of the one you picked.
  colours: {
    hero: { field: '#cf1f22', ink: '#ffffff', step: '#b3181b', act: '#f4c93f', actInk: '#101a2c', liquid: '#f4c93f', glass: '#a31417' },
    bar: { field: '#f4c93f', ink: '#101a2c', step: '#e8b92b', act: '#101a2c', actInk: '#ffffff', liquid: '#cf1f22', glass: '#dcab1e' },
    members: { field: '#1749a6', ink: '#ffffff', step: '#113a88', act: '#f4c93f', actInk: '#101a2c', hot: '#ff4a1f', hotInk: '#101a2c', liquid: '#f4c93f', glass: '#0f3278' },
    music: { field: '#f4c93f', ink: '#101a2c', step: '#ebbd2f', act: '#101a2c', actInk: '#ffffff', liquid: '#cf1f22', glass: '#dcab1e' },
    cards: { field: '#0d7a57', ink: '#ffffff', step: '#0a6447', act: '#f4c93f', actInk: '#101a2c', liquid: '#f4c93f', glass: '#08553c' },
    tour: { field: '#101a2c', ink: '#ffffff', step: '#1c2a45', act: '#f4c93f', actInk: '#101a2c', liquid: '#f4c93f', glass: '#23324f' },
    stay: { field: '#cf1f22', ink: '#ffffff', step: '#b3181b', act: '#f4c93f', actInk: '#101a2c', liquid: '#f4c93f', glass: '#a31417' },
    words: { field: '#f5f6f8', ink: '#101a2c', step: '#e3e7ee', act: '#1749a6', actInk: '#ffffff', liquid: '#cf1f22', glass: '#d3d9e3' },
    foot: { field: '#101a2c', ink: '#ffffff', step: '#1c2a45', act: '#f4c93f', actInk: '#101a2c', liquid: '#f4c93f', glass: '#23324f' },
  },
  // The stripes of the shirt, left to right. Used on the STAY card and in the closing wordmark.
  stripes: ['#0d7a57', '#1749a6', '#cf1f22', '#f4c93f'],

  hero: {
    // `pull` is the letter a visitor can take out of the first word. Leave it off for a group without one.
    words: ['STRAY', 'KIDS'],
    pull: { at: 2, letter: 'R', second: '스테이', secondLang: 'ko', out: 'Take the R out of STRAY', back: 'Put the R back into STRAY', said: 'The headline now reads STAY.', unsaid: 'The headline reads STRAY KIDS again.' },
    // Width of the headline in its own type size, on one line and stacked. The page corrects it if it is off.
    em: 6.6,
    emStacked: 3.711,
    photos: [
      { file: 'group-left', w: 1600, h: 1676, alt: 'Changbin, Hyunjin, Han and Bang Chan standing in a row outside Incheon Airport in May 2024' },
      { file: 'group-right', w: 1600, h: 1631, y: 10, alt: 'Lee Know, Seungmin, I.N and Felix next to them in the same row' },   // y: on short phones, cut this much sky first
    ],
    split: 49.32,
    say: 'An unofficial fan page for Stray Kids, who write most of their own songs. Pull out the R to see what their fans are called.',
    sayAfter: 'STAY is what the fans are called. Felix explained it in 2020: take the R out of Stray and it becomes Stay.',
    actions: [
      { label: 'Pick your bias', to: '#members' },
      { label: 'Pull three cards', to: '#cards' },
    ],
  },

  members: {
    title: 'Pick your bias',
    say: 'A bias is your favourite member. Tap a face to read about them, then hold the button to make it official.',
    all: { label: 'All eight', short: 'All', note: 'Eight members, who also split into three smaller teams.' },
    // One photo of everybody, cut out by tools/cut-out.swift, which also writes crew.json: who stands where. Leave
    // `photo` out and the members stand in a row of portraits instead.
    photo: { file: 'crew', alt: 'The members side by side in black suits at the Golden Disc Awards in January 2026. From left to right: Lee Know, Han, I.N, Felix, Bang Chan, Hyunjin, Seungmin and Changbin' },
    units: [
      { id: '3racha', label: '3RACHA', note: 'The producers. They made mixtapes together before the group existed.', who: ['bang-chan', 'changbin', 'han'] },
      { id: 'danceracha', label: 'Danceracha', short: 'Dance', note: 'The dance line.', who: ['lee-know', 'hyunjin', 'felix'] },
      { id: 'vocalracha', label: 'Vocalracha', short: 'Vocal', note: 'The vocal pair.', who: ['seungmin', 'i-n'] },
    ],
    list: [
      {
        id: 'bang-chan', name: 'Bang Chan', korean: '방찬', does: 'Leader, producer, vocals, rap', born: '3 October 1997', from: 'Sydney', extra: 'SKZOO character: Wolf Chan.', focus: 0.583,
        fact: 'Passed a JYP audition in Australia at 13. Years later picked the other members, named the group and designed its logo.',
      },
      {
        id: 'lee-know', name: 'Lee Know', korean: '리노', does: 'Dance, vocals', born: '25 October 1998', from: 'Gimpo', extra: 'SKZOO character: Leebit.', focus: 0.5,
        fact: 'Last of the eight to join JYP, sent home in episode four of the survival show, then brought back for the finale. Has a second-degree black belt in taekwondo.',
      },
      {
        id: 'changbin', name: 'Changbin', korean: '창빈', does: 'Rap, producer', born: '11 August 1999', from: 'Yongin', extra: 'SKZOO character: Dwaekki.', focus: 0.52,
        fact: 'Put out mixtapes as SpearB with Bang Chan and Han while still a trainee, without telling the company.',
      },
      {
        id: 'hyunjin', name: 'Hyunjin', korean: '현진', does: 'Dance, rap', born: '20 March 2000', from: 'Seoul', extra: 'SKZOO character: Jiniret.', focus: 0.5,
        fact: 'Scouted by JYP on a shopping trip in middle school, with no dance training before that.',
      },
      {
        id: 'han', name: 'Han', korean: '한', does: 'Rap, vocals, producer', born: '14 September 2000', from: 'Incheon', extra: 'SKZOO character: Han Quokka.', focus: 0.472,
        fact: 'Had 204 songs registered by August 2026. At 22, became the youngest idol to be made a full member of Korea’s music copyright association.',
      },
      {
        id: 'felix', name: 'Felix', korean: '필릭스', does: 'Dance, rap', born: '15 September 2000', from: 'Sydney', extra: 'SKZOO character: BbokAri.', focus: 0.5,
        fact: 'Did taekwondo for twelve years and won 63 medals, then was found by JYP on Facebook. That very low voice is Felix.',
      },
      {
        id: 'seungmin', name: 'Seungmin', korean: '승민', does: 'Vocals', born: '22 September 2000', from: 'Seoul', extra: 'SKZOO character: PuppyM.', focus: 0.5,
        fact: 'Wanted to be a baseball player and pitched as a kid. Threw the first pitch when Team Korea met the LA Dodgers in Seoul in 2024.',
      },
      {
        id: 'i-n', name: 'I.N', korean: '아이엔', does: 'Vocals', born: '8 February 2001', from: 'Busan', extra: 'SKZOO character: FoxI.Ny.', focus: 0.5,
        fact: 'The youngest. Learned to love singing by performing trot, Korea’s old-school pop, at church.',
      },
    ],
  },

  music: {
    title: 'Nine No.\u00a01s in a row',
    say: 'From ODDINARY to This & That, every record they have put on the Billboard 200 has opened at No.\u00a01. No act had started with nine before.',
    note: 'Albums, EPs and mixtapes, newest first. Singles and compilations are left out.',
    next: { date: '2027-01-19', before: 'Next out: KNOW, the first solo album by Lee Know, on 19 January 2027.', after: 'New: KNOW, the first solo album by Lee Know, out since 19 January 2027.' },
    extra: 'Show Japanese releases',
    top: 'No. 1',
    topLong: 'Opened at No. 1 on the Billboard 200',
    list: [
      { title: 'Suiatsu', date: '2026-11-25', kind: 'Japanese EP', lead: 'Suiatsu', extra: true },
      { title: 'This & That', date: '2026-08-07', kind: 'EP', lead: 'This & That', top: true, songs: ['Run It', 'After You', 'Farming', 'I Do', 'Way Out', 'Back Then'] },
      { title: 'Do It', date: '2025-11-21', kind: 'Mixtape', lead: 'Do It', top: true, songs: ['Divine'] },
      { title: 'Karma', date: '2025-08-22', kind: 'Album', lead: 'Ceremony', top: true },
      { title: 'Hollow', date: '2025-06-18', kind: 'Japanese EP', lead: 'Hollow', extra: true },
      { title: 'Hop', date: '2024-12-13', kind: 'Mixtape', lead: 'Walkin on Water', top: true },
      { title: 'Giant', date: '2024-11-13', kind: 'Japanese album', lead: 'Giant', extra: true },
      { title: 'Ate', date: '2024-07-19', kind: 'EP', lead: 'Chk Chk Boom', top: true },
      { title: 'Rock-Star', date: '2023-11-10', kind: 'EP', lead: 'Lalalala', top: true },
      { title: 'Social Path / Super Bowl', date: '2023-09-06', kind: 'Japanese EP', lead: 'Social Path', extra: true, songs: ['Super Bowl'] },
      { title: '5-Star', date: '2023-06-02', kind: 'Album', lead: 'S-Class', top: true },
      { title: 'The Sound', date: '2023-02-22', kind: 'Japanese album', lead: 'The Sound', extra: true },
      { title: 'Maxident', date: '2022-10-07', kind: 'EP', lead: 'Case 143', top: true },
      { title: 'Circus', date: '2022-06-22', kind: 'Japanese EP', lead: 'Circus', extra: true },
      { title: 'Oddinary', date: '2022-03-18', kind: 'EP', lead: 'Maniac', top: true },
      { title: 'Noeasy', date: '2021-08-23', kind: 'Album', lead: 'Thunderous' },
      { title: 'All In', date: '2020-11-04', kind: 'Japanese EP', lead: 'All In', extra: true },
      { title: 'In Life', date: '2020-09-14', kind: 'Reissue', lead: 'Back Door' },
      { title: 'Go Live', date: '2020-06-17', kind: 'Album', lead: 'God’s Menu' },
      { title: 'Clé: Levanter', date: '2019-12-09', kind: 'EP', lead: 'Levanter', songs: ['Double Knot'] },
      { title: 'Clé 2: Yellow Wood', date: '2019-06-19', kind: 'EP', lead: 'Side Effects' },
      { title: 'Clé 1: Miroh', date: '2019-03-25', kind: 'EP', lead: 'Miroh' },
      { title: 'I Am You', date: '2018-10-22', kind: 'EP', lead: 'I Am You' },
      { title: 'I Am Who', date: '2018-08-06', kind: 'EP', lead: 'My Pace' },
      { title: 'I Am Not', date: '2018-03-26', kind: 'EP', lead: 'District 9' },
      { title: 'Mixtape', date: '2018-01-08', kind: 'Pre-debut EP', lead: 'Hellevator' },
    ],
  },

  cards: {
    title: 'Fill the binder',
    say: 'Twenty-four photocards, three for each member. Every pull has at least one you are missing, and your bias turns up twice as often. You can throw them around, too.',
    button: 'Pull three cards',
    first: ['han-2026-06', 'felix-2024-12', 'seungmin-2026-02'],
    list: [
      'bang-chan-2024-05', 'bang-chan-2025-10', 'bang-chan-2026-02',
      'lee-know-2024-05', 'lee-know-2024-12', 'lee-know-2025-09',
      'changbin-2024-05', 'changbin-2024-12', 'changbin-2026-01',
      'hyunjin-2024-05', 'hyunjin-2025-09', 'hyunjin-2026-01',
      'han-2024-05', 'han-2026-01', 'han-2026-06',
      'felix-2024-05', 'felix-2024-12', 'felix-2025-08',
      'seungmin-2024-05', 'seungmin-2025-10', 'seungmin-2026-02',
      'i-n-2024-05', 'i-n-2025-03', 'i-n-2026-02',
    ],
  },

  tour: {
    name: 'The RUN IT tour',
    regions: [
      { id: 'asia', label: 'Asia' },
      { id: 'america', label: 'North America', short: 'America' },
      { id: 'europe', label: 'Europe' },
    ],
    all: { label: 'Every stop', short: 'All' },
    played: 'Show dates already played',
    note: 'Lee Know starts military service in the first quarter of 2027, so the North American and European dates are set for the other seven. Dates can move: check the official site before you book.',
    photo: { file: 'stage-toronto', w: 2000, h: 960, alt: 'A packed stadium at night in front of a huge stage, its side screens showing the words Stray Kids', caption: ['Toronto’s Rogers Stadium after its first ever concert: Stray Kids, 29 June 2025.', 'They go back on 25 June 2027.'] },
    stops: [
      { city: 'Seoul', venue: 'KSPO Dome', region: 'asia', dates: ['2026-07-25', '2026-07-26', '2026-07-29', '2026-08-01', '2026-08-02'] },
      { city: 'Tokyo', venue: 'MUFG Stadium', region: 'asia', dates: ['2026-08-29', '2026-08-30'] },
      { city: 'Nagoya', venue: 'Vantelin Dome', region: 'asia', dates: ['2026-09-05', '2026-09-06'] },
      { city: 'Osaka', venue: 'Kyocera Dome', region: 'asia', dates: ['2026-09-19', '2026-09-20'] },
      { city: 'Fukuoka', venue: 'Mizuho PayPay Dome', region: 'asia', dates: ['2026-10-24'] },
      { city: 'Tokyo', venue: 'Tokyo Dome', region: 'asia', dates: ['2026-11-06', '2026-11-07', '2026-11-08'] },
      { city: 'Hong Kong', venue: 'Kai Tak Stadium', region: 'asia', dates: ['2026-12-05'] },
      { city: 'Taipei', venue: 'Taipei Dome', region: 'asia', dates: ['2026-12-12'] },
      { city: 'Seoul', venue: 'Gocheok Sky Dome', region: 'asia', dates: ['2027-01-01', '2027-01-02'] },
      { city: 'Bangkok', venue: 'Impact Arena', region: 'asia', dates: ['2027-01-16', '2027-01-17'] },
      { city: 'Singapore', venue: 'Singapore Indoor Stadium', region: 'asia', dates: ['2027-03-06', '2027-03-07'] },
      { city: 'Yokohama', venue: 'Nissan Stadium', region: 'asia', dates: ['2027-04-24', '2027-04-25'] },
      { city: 'Osaka', venue: 'Yanmar Stadium Nagai', region: 'asia', dates: ['2027-05-04', '2027-05-05'] },
      { city: 'Seattle', venue: 'Lumen Field', region: 'america', dates: ['2027-05-16'] },
      { city: 'Vancouver', venue: 'BC Place', region: 'america', dates: ['2027-05-19'] },
      { city: 'Santa Clara', venue: 'Levi’s Stadium', region: 'america', dates: ['2027-05-22'] },
      { city: 'San Diego', venue: 'Petco Park', region: 'america', dates: ['2027-05-25'] },
      { city: 'Los Angeles', venue: 'SoFi Stadium', region: 'america', dates: ['2027-05-29'] },
      { city: 'Arlington', venue: 'AT&T Stadium', region: 'america', dates: ['2027-06-03'] },
      { city: 'Houston', venue: 'Reliant Stadium', region: 'america', dates: ['2027-06-05'] },
      { city: 'Atlanta', venue: 'Mercedes-Benz Stadium', region: 'america', dates: ['2027-06-08'] },
      { city: 'Miami', venue: 'Hard Rock Stadium', region: 'america', dates: ['2027-06-11'] },
      { city: 'Orlando', venue: 'Camping World Stadium', region: 'america', dates: ['2027-06-14'] },
      { city: 'Chicago', venue: 'Soldier Field', region: 'america', dates: ['2027-06-18', '2027-06-19'] },
      { city: 'Baltimore', venue: 'M&T Bank Stadium', region: 'america', dates: ['2027-06-22'] },
      { city: 'Toronto', venue: 'Rogers Stadium', region: 'america', dates: ['2027-06-25'] },
      { city: 'East Rutherford', venue: 'MetLife Stadium', region: 'america', dates: ['2027-06-29'] },
      { city: 'Paris', venue: 'Plenitude Arena', region: 'europe', dates: ['2027-07-09', '2027-07-10'] },
      { city: 'London', venue: 'Tottenham Hotspur Stadium', region: 'europe', dates: ['2027-07-13', '2027-07-14'] },
      { city: 'Munich', venue: 'Allianz Arena', region: 'europe', dates: ['2027-07-17', '2027-07-18'] },
      { city: 'Vienna', venue: 'Ernst-Happel-Stadion', region: 'europe', dates: ['2027-07-21'] },
      { city: 'Barcelona', venue: 'Estadi Olímpic Lluís Companys', region: 'europe', dates: ['2027-07-24'] },
      { city: 'Arnhem', venue: 'GelreDome', region: 'europe', dates: ['2027-07-27', '2027-07-28'] },
      { city: 'Milan', venue: 'San Siro', region: 'europe', dates: ['2027-07-31'] },
    ],
  },

  stay: {
    title: 'Make a STAY card',
    say: 'STAY is what Stray Kids fans are called. Put your name on a card and save it as a picture.',
    fan: 'STAY',
    fanKorean: '스테이',
    since: 'STAY since',
    years: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    button: 'Save my card',
    note: 'Fan-made, not an official membership. Nothing you type leaves this page.',
  },

  words: {
    title: 'New here?',
    say: 'The words and questions that come up most, in plain English.',
    photo: { file: 'fans-2023', w: 1600, h: 646, alt: 'The eight members in winter jackets, most of them with a microphone, standing in front of a crowd of fans', caption: 'With STAY at a small fan meeting for the TV show Music Core, November 2023.' },
    list: [
      { id: 'who', q: 'Who are Stray Kids?', a: 'A K-pop group put together by JYP Entertainment in 2017. They debuted on 25 March 2018 and have been eight since late 2019: Bang Chan, Lee Know, Changbin, Hyunjin, Han, Felix, Seungmin and I.N. Most of the songs are written and produced by three of them.' },
      { id: 'start', q: 'Where do I start?', a: 'Play these in order and hear the group grow up: “Hellevator”, “Miroh”, “God’s Menu”, “Thunderous”, “Maniac”, “S-Class”, “Chk Chk Boom”, “This & That”.' },
      { id: 'stay', q: 'What is a STAY?', a: 'A Stray Kids fan. The name was announced on 1 August 2018. Take the R out of Stray and there it is.' },
      { id: 'bias', q: 'What does bias mean?', a: 'Your favourite member. A bias wrecker is the one who keeps trying to take the spot.' },
      { id: '3racha', q: 'What is 3RACHA?', a: 'Bang Chan, Changbin and Han, the producers inside the group. The dance line and the vocal pair got matching names: Danceracha and Vocalracha.' },
      { id: 'mala', q: 'What is mala taste music?', a: 'Mala is a hot, numbing Sichuan flavour. The label stuck after “God’s Menu” in 2020: a bit much at first, then you want more. When people called the songs noisy, the group named an album NOEASY.' },
      { id: 'skzoo', q: 'Who are SKZOO?', a: 'Eight animal characters, one for each member: Wolf Chan, Leebit, Dwaekki, Jiniret, Han Quokka, BbokAri, PuppyM and FoxI.Ny.' },
      { id: 'photocard', q: 'What is a photocard?', a: 'A small printed photo of one member, packed at random inside an album. Fans swap them to finish a set, which is what the binder on this page is for.' },
      { id: 'nachimbong', q: 'What is the light stick called?', a: 'Nachimbong. Nachimban is Korean for compass and bong is a stick, so it is a compass you can wave.' },
    ],
  },

  foot: {
    build: 'STAY',
    title: 'You came in STRAY. You can leave STAY.',
    official: [
      { label: 'Official site', to: 'https://straykids.jype.com' },
      { label: 'YouTube', to: 'https://www.youtube.com/@StrayKids' },
      { label: 'Instagram', to: 'https://www.instagram.com/realstraykids' },
      { label: 'X', to: 'https://x.com/Stray_Kids' },
    ],
    legal: 'Made by a fan. Not connected to Stray Kids or JYP Entertainment.',
    sources: [
      { label: 'Wikipedia', to: 'https://en.wikipedia.org/wiki/Stray_Kids' },
      { label: 'Billboard', to: 'https://www.billboard.com/music/chart-beat/stray-kids-this-and-that-number-one-billboard-200-chart-1236317298/' },
      { label: 'iHeart', to: 'https://www.iheart.com/content/2020-02-05-stray-kids-explain-the-origin-of-their-fanbase-name' },
      { label: 'Soompi', to: 'https://www.soompi.com/article/1208651wpp/stray-kids-unveils-fan-club-name-ahead-comeback' },
      { label: 'Live Nation', to: 'https://news.livenationentertainment.com/news/stray-kids-announce-2027-world-tour-run-it-across-north-america-europe-and-the-uk' },
      { label: 'GMA News', to: 'https://www.gmanetwork.com/news/showbiz/showbizabroad/1008434/stray-kids-lee-know-to-enlist-in-south-korean-military-in-2027/story' },
      { label: 'Sports Kyunghyang', to: 'https://sports.khan.co.kr/en/article/202612231300007/' },
    ],
  },
};
