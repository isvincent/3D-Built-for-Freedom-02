// 教材內容（取自原作 L06 Built for Freedom）。*星號* 內為重點字，點了會出現單字卡。

export const WORDS = [
  ['freedom', '/ˈfriːdəm/', 'n.', '自由', 'The statue is a symbol of freedom.'],
  ['statue', '/ˈstætʃuː/', 'n.', '雕像', 'The statue stands on Liberty Island.'],
  ['remove', '/rɪˈmuːv/', 'v.', '移除；揭下', 'Bartholdi removed the flag from the statue.'],
  ['celebration', '/ˌselɪˈbreɪʃn/', 'n.', '慶祝', 'The soldiers fired their guns in celebration.'],
  ['independence', '/ˌɪndɪˈpendəns/', 'n.', '獨立', 'America celebrated 100 years of independence.'],
  ['monument', '/ˈmɑːnjumənt/', 'n.', '紀念碑', 'The monument is 305 feet tall.'],
  ['symbolize', '/ˈsɪmbəlaɪz/', 'v.', '象徵', 'The torch symbolizes hope and freedom.'],
  ['firmly', '/ˈfɜːrmli/', 'adv.', '牢固地', 'She holds the torch firmly in her right hand.'],
  ['represent', '/ˌreprɪˈzent/', 'v.', '代表', 'The seven spikes represent the rays of the sun.'],
  ['ancient', '/ˈeɪnʃənt/', 'adj.', '古代的', 'Her robe is in the ancient Roman style.'],
  ['slavery', '/ˈsleɪvəri/', 'n.', '奴隸制度', 'The broken chains represent the end of slavery.'],
  ['unfair', '/ʌnˈfer/', 'adj.', '不公平的', 'Everyone wants freedom from unfair treatment.'],
  ['treatment', '/ˈtriːtmənt/', 'n.', '待遇；對待', 'Fair treatment is important for everyone.'],
  ['tourist', '/ˈtʊrɪst/', 'n.', '遊客', 'Every tourist wants to visit Liberty Island.'],
  ['attraction', '/əˈtrækʃn/', 'n.', '景點；吸引力', "It is one of America's biggest tourist attractions."],
  ['landmark', '/ˈlændmɑːrk/', 'n.', '地標', 'The Statue of Liberty is a famous landmark.'],
  ['globe', '/ɡloʊb/', 'n.', '地球；世界', 'Visitors come from around the globe.'],
].map(([en, ipa, pos, zh, ex]) => ({ en, ipa, pos, zh, ex }));

export const PHRASES = [
  ['even though', '儘管', 'Even though it was rainy, people came to see the statue.', '儘管下雨，人們仍來看神像。'],
  ['close to', '將近', 'Close to a million people were there.', '將近一百萬人在場。'],
  ['over time', '隨著時間過去', 'Over time, the copper turned green.', '隨著時間過去，銅變綠了。'],
  ['pay a visit to', '造訪；參觀', 'I want to pay a visit to Liberty Island.', '我想造訪自由島。'],
  ['as always', '一如往常', 'As always, she stands tall and proud.', '一如往常，她高大而自豪地站著。'],
].map(([en, zh, ex, exZh]) => ({ en, zh, ex, exZh }));

// {顯示文字|單字或片語原形}
export const READING = [
  {
    en: 'Opening', zh: '揭幕', s: [
      ['It was October 28, 1886.', '那是 1886 年 10 月 28 日。', 'It was October 28, 1886.'],
      ["{Even though|even though} it was a rainy day in New York City, {close to|close to} a million people were out for their first look at the city's newest addition on Bedloe's Island, which was later renamed Liberty Island.", '儘管紐約下著雨，將近一百萬人仍出門，第一次看這座城市在貝德羅島（後改名自由島）上的最新地標。', 'It was rainy, but almost a million people came to see the new statue.'],
      ['When French sculptor Frédéric Auguste Bartholdi {removed|remove} the large French flag from the front of his latest creation, the crowds cheered and the soldiers fired their guns in {celebration|celebration}.', '當法國雕塑家巴托爾迪揭下作品前的法國大旗，人群歡呼，士兵鳴槍慶祝。', 'Bartholdi removed the French flag. People cheered, and soldiers fired guns to celebrate.'],
      ['The grand sight before their eyes was the {Statue|statue} of Liberty.', '他們眼前的壯麗景象，正是自由女神像。', 'They saw the Statue of Liberty!'],
    ],
  },
  {
    en: 'Introduction', zh: '介紹', s: [
      ['The Statue of Liberty is a gift that France presented to America to celebrate its one hundred years of {independence|independence} from Great Britain.', '自由女神像是法國贈送給美國的禮物，慶祝美國脫離英國獨立一百週年。', 'France gave the statue to America for its 100th birthday of independence.'],
      ['The full height of the {monument|monument} is 305 feet, and the statue itself stands 151 feet tall.', '紀念碑全高 305 英尺，神像本身高 151 英尺。', 'It is 305 feet tall in all. The statue is 151 feet tall.'],
      ["When it was first created, the statue's copper surface was reddish-brown.", '剛完成時，神像的銅表面是紅棕色的。', 'At first, she was reddish-brown.'],
      ['{Over time|over time}, this outer layer has been exposed to the air and oxidized so much that it has turned green.', '隨著時間過去，外層暴露在空氣中氧化，變成了綠色。', 'Over time, the air changed her color to green.'],
    ],
  },
  {
    en: 'Meaning', zh: '象徵（一）', s: [
      ['Each part of the statue has a special meaning.', '神像的每個部位都有特殊意義。', 'Every part means something special.'],
      ['In her left hand, Lady Liberty holds a giant tablet with the date “July 4, 1776” on it.', '她的左手握著巨型石板，上面刻著「1776 年 7 月 4 日」。', 'Her left hand holds a tablet: July 4, 1776.'],
      ['It was on this day that the United States became independent, and the tablet {symbolizes|symbolize} a new and free America.', '就在這一天美國獨立，石板象徵嶄新自由的美國。', 'America became independent on that day.'],
      ['A giant torch, which symbolizes that Lady Liberty lights the way to {freedom|freedom}, is held {firmly|firmly} in her right hand.', '巨型火炬象徵女神照亮通往自由的道路，被牢牢握在右手中。', 'Her right hand holds a torch. It lights the way to freedom.'],
    ],
  },
  {
    en: 'Meaning', zh: '象徵（二）', s: [
      ["Other symbolic parts of the statue include Lady Liberty's crown, her dress, and the broken chains at her feet.", '其他象徵部位包括冠冕、長袍與腳邊的斷鏈。', 'Her crown, dress, and broken chains also have meanings.'],
      ['Seven spikes rise from the top of the crown and {represent|represent} the rays of the sun.', '冠冕頂端升起七道尖芒，代表太陽的光芒。', 'Seven spikes on her crown are like sun rays.'],
      ['Lady Liberty is thus divine and shines her heavenly light on the world.', '因此女神如神聖般，將天光照耀世界。', 'She shines her light on the world.'],
      ['Her robe in the {ancient|ancient} Roman style shows that Bartholdi was also inspired by Libertas, the Roman goddess of freedom.', '古羅馬風格長袍顯示巴托爾迪也受到羅馬自由女神 Libertas 的啟發。', 'Her dress is ancient Roman style, like Libertas.'],
      ['The broken chains represent the end of {slavery|slavery} in the United States and symbolize freedom from {unfair|unfair} {treatment|treatment}.', '斷鏈代表美國奴隸制度的結束，象徵免於不公平待遇的自由。', 'The broken chains mean slavery ended.'],
    ],
  },
  {
    en: 'Conclusion', zh: '結語', s: [
      ["Today, the Statue of Liberty is one of America's biggest {tourist|tourist} {attractions|attraction}.", '今天，自由女神像是美國最大的旅遊景點之一。', 'Today, many tourists visit her.'],
      ['It is such a popular {landmark|landmark} that every visitor to New York City has heard of it and wants to {pay a visit to|pay a visit to} Liberty Island.', '它是如此受歡迎的地標，每位紐約訪客都聽過它，想造訪自由島。', 'She is so famous that everyone wants to visit.'],
      ['{As always|as always}, Lady Liberty stands tall and proud.', '一如往常，自由女神高大而自豪地站著。', 'As always, she stands tall and proud.'],
      ['She is a symbol of hope and freedom for visitors from around the {globe|globe}.', '她是全球訪客心中希望與自由的象徵。', 'She means hope and freedom to the whole world.'],
    ],
  },
].map(p => ({ ...p, s: p.s.map(([en, zh, a2]) => ({ en, zh, a2 })) }));

export const STATIONS = [
  {
    zh: '渡輪上', en: 'On the Ferry', view: 'ferry', place: 'Battery Park 出發，遠望女神與曼哈頓',
    mia: 'Welcome aboard! I am Mia, your guide. Look — Lady Liberty is waiting for us!',
    miaZh: '歡迎上船！我是導覽員 Mia。看——自由女神在等我們！',
    lines: [{ en: 'Welcome to Liberty Island. This is the Statue of Liberty, a gift from France to America.', zh: '歡迎來到自由島。這是自由女神像，法國送給美國的禮物。', a2: 'Welcome to Liberty Island. This is the Statue of Liberty, a gift from France to America.' }],
    words: ['tourist', 'attraction', 'landmark'], action: ['sail', '渡輪啟航'],
    quiz: { q: 'The torch is a symbol of ___ .', o: ['freedom', 'a rainy day', 'a ship'], a: 0, why: '火炬照亮通往自由的道路，第 3 站會揭曉。' },
  },
  {
    zh: '1886 揭幕', en: 'The Unveiling, 1886', view: 'plaza', place: '揭幕廣場，雨中的十月',
    mia: 'Even though it was rainy, close to a million people cheered!',
    miaZh: '儘管下著雨，將近一百萬人仍高聲歡呼！',
    para: 0, words: ['freedom', 'statue', 'remove', 'celebration'], action: ['unveil', '重演揭幕'],
    quiz: { q: 'When was the Statue of Liberty unveiled?', o: ['July 4, 1776', 'October 28, 1886', 'January 1, 1900'], a: 1, why: 'It was October 28, 1886.' },
  },
  {
    zh: '基座與堡壘', en: 'The Pedestal', view: 'base', place: 'Fort Wood 十一角星形堡壘',
    mia: 'The monument is 305 feet tall. The statue itself stands 151 feet tall.',
    miaZh: '紀念碑全高 305 英尺，神像本身高 151 英尺。',
    para: 1, words: ['independence', 'monument'], action: ['measure', '量高 151 / 305'],
    quiz: { q: 'Why did the statue turn green?', o: ['It was painted green in 1886.', 'The copper oxidized over time.', 'Tourists touched it too much.'], a: 1, why: '銅暴露在空氣中氧化，形成綠色銅鏽。' },
  },
  {
    zh: '火炬與石板', en: 'Torch and Tablet', view: 'upper', place: '右手火炬，左手石板',
    mia: 'Look at her right hand. She holds a torch firmly. It lights the way to freedom.',
    miaZh: '看她的右手，她牢牢握著火炬，照亮通往自由的道路。',
    para: 2, words: ['freedom', 'symbolize', 'firmly'], action: ['torch', '點亮火炬'],
    quiz: { q: 'What date is on the tablet?', o: ['October 28, 1886', 'July 4, 1776', 'July 4, 1886'], a: 1, why: 'JULY IV MDCCLXXVI，美國獨立之日。' },
  },
  {
    zh: '冠冕與斷鏈', en: 'Crown, Robe and Chains', view: 'figure', place: '由頭到腳，走近女神',
    mia: 'Her crown has seven spikes, and the broken chains at her feet represent the end of slavery.',
    miaZh: '冠冕有七道尖芒，腳邊斷鏈代表奴隸制度結束。',
    para: 3, words: ['represent', 'ancient', 'slavery', 'unfair', 'treatment'], action: ['chains', '看腳邊斷鏈'],
    quiz: { q: 'The broken chains represent…', o: ['a new prison', 'the end of slavery', 'a long journey by ship'], a: 1, why: '也象徵免於不公平待遇的自由。' },
  },
  {
    zh: '觀景點', en: 'The Viewpoint', view: 'hero', place: '女神與曼哈頓天際線',
    mia: 'As always, she stands tall and proud.',
    miaZh: '一如往常，她高大而自豪地站著。',
    para: 4, words: ['tourist', 'attraction', 'landmark', 'globe'], action: ['skyline', '遠望曼哈頓'],
    quiz: { q: 'The landmark is ___ popular ___ everyone wants to visit it.', o: ['such … that', 'so … that', 'so … as'], a: 1, why: 'so + 形容詞 + that，如此……以致於……' },
  },
];

export const SYMBOLS = {
  torch: { zh: '火炬', en: 'The Torch', view: 'torch', l: ['The torch *lights the way* to *freedom*.', 'Lady Liberty holds it *firmly* in her *right hand*.'], note: '火炬象徵女神為世界照亮通往自由的道路；她用右手牢牢握著它。火焰是鍍金的，夜晚會發光。', quiz: { q: 'What does the torch symbolize?', o: ['It lights the way to freedom.', 'It shows the date of independence.', 'It represents the rays of the sun.'], a: 0 } },
  tablet: { zh: '石板', en: 'The Tablet', view: 'tablet', l: ['The tablet shows *July 4, 1776*.', 'It *symbolizes* a new and *free America*.'], note: '左手石板刻著 1776 年 7 月 4 日（羅馬數字 JULY IV MDCCLXXVI），美國獨立之日，象徵嶄新自由的美國。', quiz: { q: 'What date is on the tablet?', o: ['October 28, 1886', 'July 4, 1776', 'July 4, 1886'], a: 1 } },
  crown: { zh: '冠冕七尖', en: 'The Crown', view: 'crown', l: ['*Seven spikes* rise from the crown.', 'They *represent* the *rays of the sun*.'], note: '冠冕上的七道尖芒代表太陽的光芒，也象徵自由之光照耀七大洲與七大洋。冠冕內有 25 扇窗。', quiz: { q: 'The seven spikes represent…', o: ['seven ships', 'the rays of the sun', 'seven states'], a: 1 } },
  robe: { zh: '古羅馬長袍', en: 'The Robe', view: 'robe', l: ['Her robe is in the *ancient Roman* style.', 'It was inspired by *Libertas*, the goddess of freedom.'], note: '長袍採古羅馬風格，靈感來自羅馬自由女神 Libertas。仔細看 3D 模型上的褶皺與斜披肩帶。', quiz: { q: 'Who inspired the robe?', o: ['Libertas, the Roman goddess of freedom', 'A French queen', 'An American tourist'], a: 0 } },
  chains: { zh: '腳邊斷鏈', en: 'The Broken Chains', view: 'chains', l: ['The *broken chains* are at her *feet*.', 'They represent the *end of slavery*.'], note: '腳邊斷裂的鎖鏈代表美國奴隸制度的結束，象徵免於不公平待遇的自由——她正邁步向前，離開束縛。', quiz: { q: 'The broken chains represent…', o: ['a new prison', 'the end of slavery', 'a long journey by ship'], a: 1 } },
  base: { zh: '基座與星形堡壘', en: 'The Pedestal', view: 'base', l: ['The monument is *305 feet* tall.', 'The statue itself stands *151 feet* tall.'], note: '全高 305 英尺，神像本身 151 英尺。基座建在星形堡壘（Fort Wood）之上，法國送神像、美國建基座。', quiz: { q: 'How tall is the statue itself?', o: ['305 feet', '151 feet', '93 feet'], a: 1 } },
};

export const PATTERNS = [
  { t: 'It is / was … that …', zh: '強調句。想強調人、事、時、地，就把它放進 It was ___ that ___。', ex: 'It was *on this day* that the United States became independent.', q: '___ in 1886 ___ the statue was unveiled.（強調時間）', o: ['It was … that', 'It is … so', 'Such … that'], a: 0 },
  { t: 'so + 形容詞/副詞 + that …', zh: '「如此……以致於……」so 後面接形容詞或副詞。', ex: 'The copper was exposed to the air *so much that* it turned green.', q: 'The landmark is ___ popular ___ everyone wants to visit it.', o: ['such … that', 'so … that', 'so … as'], a: 1 },
  { t: 'such + (a/an) + 形容詞 + 名詞 + that …', zh: 'such 後面接名詞片語；單數可數名詞要加 a/an。', ex: 'It is *such a popular landmark that* every visitor wants to see it.', q: 'It was ___ rainy day ___ the ground was wet.（用 such）', o: ['so a … that', 'such a … that', 'such … so'], a: 1 },
  { t: '造句挑戰', zh: '選出正確順序，拼出課文句。', ex: 'It is such a popular landmark that every visitor wants to pay a visit to Liberty Island.', hideEx: true, q: '正確順序是？', o: ['It is such a popular landmark that every visitor wants to visit.', 'It is so a popular landmark that every visitor wants to visit.', 'Such it is a popular landmark that every visitor wants to visit.'], a: 0 },
];

export const SPEAKING = [
  ['*Welcome* to Liberty Island. / This is the *Statue of Liberty*, / a *gift* from France to America.', '歡迎來到自由島。這是自由女神像，法國送給美國的禮物。', 'hero'],
  ['*Look* at her right hand. / She holds a *torch firmly*. / It *lights the way* to freedom.', '看她的右手，她牢牢握著火炬，照亮通往自由的道路。', 'torch'],
  ["In her *left hand* is a tablet. / The date is *July 4, 1776*, / America's *Independence Day*.", '左手是石板，日期是 1776 年 7 月 4 日，美國獨立日。', 'tablet'],
  ['Her crown has *seven spikes*, / and the *broken chains* at her feet / represent the *end of slavery*. / *As always*, she is a symbol of *hope*.', '冠冕有七道尖芒，腳邊斷鏈代表奴隸制度結束。一如往常，她是希望的象徵。', 'crown'],
].map(([t, zh, view]) => ({ t, zh, view }));

export const FINAL = [
  ['When was the Statue of Liberty unveiled?', ['July 4, 1776', 'October 28, 1886', 'January 1, 1900'], 1, 0],
  ["France presented the statue to celebrate America's ___ .", ['new landmark', '100 years of independence', 'ancient robe'], 1, 1],
  ['Why did the statue turn green?', ['It was painted green in 1886.', 'The copper oxidized over time.', 'Tourists touched it too much.'], 1, 1],
  ['The seven spikes represent ___ .', ['seven ships', 'the end of slavery', 'the rays of the sun'], 2, 3],
  ['“Close to a million” means ___ .', ['far from a million', 'almost a million', 'closed to a million'], 1, 0],
  ['Choose the correct sentence.', ['It was on this day America became independent that.', 'It was on this day that America became independent.', 'That it was on this day America became independent.'], 1, 2],
  ['It is ___ popular landmark ___ everyone wants to visit it.', ['so a … that', 'such … so', 'such a … that'], 2, 4],
  ['The broken chains symbolize freedom from ___ .', ['the globe', 'celebration', 'unfair treatment'], 2, 3],
].map(([q, o, a, para]) => ({ q, o, a, para }));

export const HANDBOOK = {
  timeline: [
    ['1776', '7 月 4 日美國獨立——石板上的 JULY IV MDCCLXXVI。', '課文第 3 段'],
    ['1865', '美國廢除奴隸制度——腳邊斷鏈象徵 the end of slavery。', '課文第 4 段'],
    ['1886', '10 月 28 日雨天揭幕，將近一百萬人歡呼；法國贈禮慶祝美國獨立一百週年。', '課文第 1、2 段'],
    ['1903', 'Emma Lazarus 詩作《The New Colossus》銅牌裝上基座，成為移民希望的象徵。', '課外延伸'],
    ['1924', '自由女神像被指定為美國國家紀念地（National Monument）。', '課外延伸'],
    ['1986', '百年修復完成，火炬火焰換上鍍金新焰；銅綠 patina 被保留下來。', '課外延伸'],
    ['Today', '她是美國最大的旅遊景點之一，一如往常高大而自豪。', '課文第 5 段'],
  ],
  people: [
    ['Frédéric Auguste Bartholdi 巴托爾迪', '法國雕塑家，1886 年親手揭下法國旗；長袍靈感來自羅馬自由女神 Libertas。', '課文人物'],
    ['Libertas', '古羅馬自由女神，長袍與冠冕造型的靈感來源。', '課文人物'],
    ['Emma Lazarus', '美國詩人，1883 年寫下《The New Colossus》，1903 年銅牌裝上基座。', '課外延伸'],
    ['Gustave Eiffel', '設計神像內部鐵骨結構的工程師，也就是巴黎鐵塔的設計者。', '課外延伸'],
  ],
  faq: [
    ['怎麼去自由島？', '遊客搭渡輪登島，主要出發點是曼哈頓 Battery Park 與 New Jersey 的 Liberty State Park；航線通常也停靠 Ellis Island。登船前需通過安檢。實際班次與票務以美國國家公園管理局（NPS）官方公告為準。'],
    ['基座與冠冕可以上去嗎？', '基座觀景台與冠冕內部（25 扇窗）採預約制、名額有限，冠冕需爬窄梯。島上還有自由女神博物館展示原始火炬。預約方式以 NPS 官方公告為準。'],
    ['她為什麼是綠色的？', '課文第 2 段：銅表面原本紅棕色，over time 暴露在空氣中氧化（oxidized），形成綠色銅鏽 patina。到「場景」拖動年代滑桿，就能看見變化。'],
    ['資料來源', '課文與單字來自課本 L06；尺寸與象徵依原作所列 NPS 統計資料。3D 是依比例重建的教學模型，不是雷射掃描；遠景天際線為示意量體。'],
  ],
};

export const TIMES = {
  morning: { zh: '清晨', en: 'In the early morning, soft light touches the torch first.', cn: '清晨，柔和的光最先照到火炬。' },
  noon: { zh: '中午', en: 'At noon, the sun is high and the sky is blue over Liberty Island.', cn: '中午太陽高掛，自由島上空一片湛藍。' },
  dusk: { zh: '傍晚', en: 'In the evening, the sky turns orange behind the statue.', cn: '傍晚，神像後方的天空轉為橘色。' },
  night: { zh: '夜晚', en: 'At night, the torch shines and lights the way to freedom.', cn: '夜裡火炬發光，照亮通往自由的道路。' },
};
