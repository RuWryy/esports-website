// ===== AI Agent for "The World of Esports" =====
//
// How the agent works:
// 1. It cleans the question (lower case, no punctuation) and splits it into words.
// 2. It finds WHAT the question is about: a game, a team or a tournament.
//    Small typos are allowed ("valorat" = "valorant").
// 3. It finds WHAT the user wants to know: developer, year, winner, details...
// 4. It remembers the last topic, so the next question can be short:
//    "tell me about dota" -> "who made it?" -> "when was it released?"
// 5. It understands English and Russian and answers in the same language.
// All knowledge is written in this file, so the agent works without internet.


/* ---------- 1. Knowledge base ---------- */

const gameInfo = {
  dota: {
    names: ["dota", "dota2", "дота", "доту", "доте", "доты"],
    title: "Dota 2", genre: "MOBA", developer: "Valve", year: 2013,
    tournament: "The International", players: "5 vs 5",
    about: {
      en: "Dota 2 is one of the most popular MOBA games in the world. Two teams of five heroes fight to destroy the enemy's Ancient.",
      ru: "Dota 2 - одна из самых популярных MOBA-игр в мире. Две команды по пять героев сражаются, чтобы разрушить главное здание противника (Древнего)."
    },
    more: {
      en: "In Dota 2 there are more than 120 heroes, and a match usually lasts 30-50 minutes. Dota is known as one of the hardest games to master.",
      ru: "В Dota 2 больше 120 героев, а матч обычно длится 30-50 минут. Доту считают одной из самых сложных игр."
    },
    winner: {
      en: "Team Spirit won The International in 2021 and 2023. NAVI won the very first one in 2011.",
      ru: "Team Spirit выиграли The International в 2021 и 2023 годах. NAVI выиграли самый первый турнир в 2011."
    }
  },
  cs: {
    names: ["cs", "cs2", "csgo", "counter", "counterstrike", "кс", "кс2", "контра", "контру", "контре"],
    title: "CS2", genre: "tactical shooter", developer: "Valve", year: 2023,
    tournament: "the Majors and BLAST Premier", players: "5 vs 5",
    about: {
      en: "CS2 (Counter-Strike 2) is a tactical shooter. Terrorists try to plant a bomb, and counter-terrorists try to stop them.",
      ru: "CS2 (Counter-Strike 2) - тактический шутер. Террористы пытаются заложить бомбу, а спецназ - помешать им."
    },
    more: {
      en: "A CS2 match is played to 13 won rounds, and teams switch sides at half time. Every round players buy weapons with the money they earned.",
      ru: "Матч в CS2 идёт до 13 выигранных раундов, в середине команды меняются сторонами. Каждый раунд игроки покупают оружие на заработанные деньги."
    },
    winner: {
      en: "NAVI won CS Majors in 2021 and 2024. G2 Esports won IEM Katowice in 2023.",
      ru: "NAVI выигрывали мейджоры по CS в 2021 и 2024 годах. G2 Esports выиграли IEM Katowice в 2023."
    }
  },
  valorant: {
    names: ["valorant", "valo", "валорант", "валоранте", "валоранта", "валик"],
    title: "Valorant", genre: "tactical shooter", developer: "Riot Games", year: 2020,
    tournament: "VALORANT Champions", players: "5 vs 5",
    about: {
      en: "Valorant is a tactical shooter by Riot Games. It is similar to CS, but every player chooses an agent with special abilities.",
      ru: "Valorant - тактический шутер от Riot Games. Он похож на CS, но каждый игрок выбирает агента с особыми способностями."
    },
    more: {
      en: "In Valorant the characters are called agents. They have four roles: duelists, controllers, initiators and sentinels.",
      ru: "Персонажей в Valorant называют агентами. У них четыре роли: дуэлянты, контроллеры, инициаторы и стражи."
    },
    winner: {
      en: "VALORANT Champions has a new winner almost every year, since 2021. The best teams qualify through regional leagues.",
      ru: "VALORANT Champions проводится с 2021 года, и победитель почти каждый год новый. Лучшие команды попадают туда через региональные лиги."
    }
  },
  lol: {
    names: ["lol", "league", "legends", "лол", "лига", "лигу", "лиге", "легенд"],
    title: "League of Legends", genre: "MOBA", developer: "Riot Games", year: 2009,
    tournament: "the World Championship (Worlds)", players: "5 vs 5",
    about: {
      en: "League of Legends is a MOBA game by Riot Games and one of the most popular games in the world.",
      ru: "League of Legends - MOBA-игра от Riot Games и одна из самых популярных игр в мире."
    },
    more: {
      en: "In League of Legends each team has five roles: top, jungle, mid, ADC and support. The Worlds champions lift the Summoner's Cup.",
      ru: "В League of Legends у каждой команды пять ролей: топ, лес, мид, ADC и саппорт. Чемпионы мира поднимают Кубок Призывателя."
    },
    winner: {
      en: "Fnatic won the first LoL World Championship in 2011.",
      ru: "Fnatic выиграли первый чемпионат мира по LoL в 2011 году."
    }
  }
};

const teamInfo = {
  spirit: {
    names: ["spirit", "спирит", "спириты"],
    en: "Team Spirit was founded in 2015 in Eastern Europe. They play Dota 2 and CS2 and won The International in 2021 and 2023.",
    ru: "Team Spirit основана в 2015 году в Восточной Европе. Играют в Dota 2 и CS2, выиграли The International в 2021 и 2023 годах."
  },
  navi: {
    names: ["navi", "natus", "vincere", "нави", "натус"],
    en: "Natus Vincere (NAVI) is a team from Ukraine, founded in 2009. They won the first The International and CS Majors in 2021 and 2024.",
    ru: "Natus Vincere (NAVI) - команда из Украины, основана в 2009 году. Выиграли первый The International и мейджоры по CS в 2021 и 2024 годах."
  },
  g2: {
    names: ["g2"],
    en: "G2 Esports is a European team founded in 2014. They are strong in League of Legends, CS2 and Valorant.",
    ru: "G2 Esports - европейская команда, основана в 2014 году. Сильны в League of Legends, CS2 и Valorant."
  },
  fnatic: {
    names: ["fnatic", "фнатик", "фнатики"],
    en: "Fnatic is one of the oldest esports organizations (2004, UK). They won the first LoL World Championship in 2011.",
    ru: "Fnatic - одна из старейших киберспортивных организаций (2004, Великобритания). Выиграли первый чемпионат мира по LoL в 2011 году."
  }
};

const facts = {
  en: [
    "Did you know? The first The International in 2011 had a prize pool of $1.6 million - much more than other events of that time.",
    "Did you know? In 2021 The International had a prize pool of more than $40 million.",
    "Did you know? The Spodek arena in Katowice has hosted Intel Extreme Masters for many years.",
    "Did you know? Worlds finals have been played in stadiums, for example in the Staples Center in Los Angeles in 2016.",
    "Did you know? CS2 replaced CS:GO in 2023, but the main rules of the game stayed the same."
  ],
  ru: [
    "Интересный факт: у первого The International в 2011 году призовой фонд был 1,6 миллиона долларов - намного больше, чем у других турниров того времени.",
    "Интересный факт: в 2021 году призовой фонд The International превысил 40 миллионов долларов.",
    "Интересный факт: арена Сподек в Катовице много лет принимает турнир Intel Extreme Masters.",
    "Интересный факт: финалы Worlds проходят на стадионах, например в Staples Center в Лос-Анджелесе в 2016 году.",
    "Интересный факт: в 2023 году CS2 заменила CS:GO, но главные правила игры остались прежними."
  ]
};

// sections of the website the agent can open
const sectionWords = {
  intro: ["about", "esports is", "что такое", "о сайте"],
  games: ["game", "игр"],
  videos: ["video", "видео", "ролик"],
  teams: ["team", "команд"],
  tournaments: ["tournament", "турнир"],
  quiz: ["quiz", "test", "квиз", "викторин", "тест"],
  contact: ["contact", "feedback", "контакт", "связ", "обратн"]
};


/* ---------- 2. Memory of the agent ---------- */

let lastTopic = "";   // last game we talked about
let userName = "";    // the agent remembers the user's name


/* ---------- 3. Helper functions ---------- */

// make text simple: lower case, no punctuation
function cleanText(text) {
  return text.toLowerCase().replace(/[.,!?;:"'()]/g, " ").replace(/\s+/g, " ").trim();
}

// does the text contain one of the phrases?
function has(text, phrases) {
  for (let i = 0; i < phrases.length; i++) {
    if (text.includes(phrases[i])) return true;
  }
  return false;
}

// how many letters must be changed to turn word a into word b
function distance(a, b) {
  const d = [];
  for (let i = 0; i <= a.length; i++) d[i] = [i];
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] == b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  return d[a.length][b.length];
}

// is the word the same as the name (a small typo is OK)?
function sameWord(word, name) {
  if (word == name) return true;
  if (name.length < 4) return false;            // short words must be exact
  if (word.startsWith(name)) return true;       // "валоранте" -> "валорант"
  return distance(word, name) <= (name.length >= 7 ? 2 : 1);
}

// find all objects (games or teams) mentioned in the words
function findAll(words, list) {
  const found = [];
  for (const key in list) {
    const names = list[key].names;
    for (let w = 0; w < words.length; w++) {
      if (names.some(function (n) { return sameWord(words[w], n); })) {
        if (!found.includes(key)) found.push(key);
      }
    }
  }
  return found;
}

function isRussian(text) {
  return /[а-яё]/i.test(text);
}


/* ---------- 4. The "brain": choose an answer ---------- */
// returns { text, go (section to open), chips (suggested questions) }

function getReply(question) {
  const text = cleanText(question);
  const words = text.split(" ");
  const ru = isRussian(text);
  const L = ru ? "ru" : "en";

  const gameChips = ru
    ? ["Кто разработал?", "Когда вышла?", "Её главный турнир", "Подробнее"]
    : ["Who made it?", "When was it released?", "Its main tournament", "Tell me more"];
  const startChips = ru
    ? ["Какие есть игры?", "Расскажи про команды", "Интересный факт", "Что ты умеешь?"]
    : ["What games are there?", "Tell me about teams", "Fun fact", "What can you do?"];

  // --- the user tells their name ---
  const nameMatch = text.match(/(?:my name is|call me|меня зовут|зови меня) ([a-zа-яё]+)/i);
  if (nameMatch && nameMatch[1].length > 1) {
    userName = nameMatch[1][0].toUpperCase() + nameMatch[1].slice(1);
    return { text: ru ? "Приятно познакомиться, " + userName + "! О чём хочешь узнать?"
                      : "Nice to meet you, " + userName + "! What would you like to know?", chips: startChips };
  }

  // --- small talk ---
  if (words.includes("hi") || words.includes("хай") || has(text, ["hello", "hey", "привет", "здравств", "добрый"])) {
    const hello = userName ? (ru ? "Привет, " + userName + "!" : "Hello, " + userName + "!") : (ru ? "Привет!" : "Hello!");
    return { text: hello + (ru ? " Спроси меня про игры, команды или турниры." : " Ask me about games, teams or tournaments."), chips: startChips };
  }
  if (has(text, ["how are you", "как дела", "как ты"])) {
    return { text: ru ? "Отлично, спасибо! Готов поговорить о киберспорте." : "I'm fine, thank you! Ready to talk about esports." };
  }
  if (has(text, ["who are you", "what are you", "кто ты", "ты кто"])) {
    return { text: ru ? "Я AI-агент этого сайта. Знаю про игры, команды и турниры и могу открыть нужный раздел."
                      : "I'm the AI agent of this website. I know about games, teams and tournaments, and I can open any section.", chips: startChips };
  }
  if (has(text, ["thank", "спасибо", "спс"])) {
    return { text: ru ? "Пожалуйста! Спрашивай ещё." : "You're welcome! Ask me anything else." };
  }
  if (words.includes("bye") || words.includes("пока") || has(text, ["goodbye", "до свидания"])) {
    return { text: ru ? "Пока! Возвращайся в мир киберспорта." : "Goodbye! Come back to the World of Esports." };
  }
  if (has(text, ["help", "what can you do", "помощь", "помоги", "что ты умеешь"])) {
    return { text: ru
      ? "Я могу: рассказать про Dota 2, CS2, Valorant и LoL; ответить, кто разработал игру и когда она вышла; рассказать про команды и турниры; сравнить две игры; посоветовать игру; рассказать факт; открыть раздел сайта (например, \"покажи видео\")."
      : "I can: tell you about Dota 2, CS2, Valorant and LoL; say who made a game and when it was released; tell about teams and tournaments; compare two games; recommend a game; tell a fun fact; open a section (for example \"show me the videos\").",
      chips: startChips };
  }

  // --- fun fact ---
  if (has(text, ["fact", "did you know", "interesting", "факт", "интересн"])) {
    const list = facts[L];
    return { text: list[Math.floor(Math.random() * list.length)], chips: ru ? ["Ещё факт", "Какие есть игры?"] : ["Another fact", "What games are there?"] };
  }

  // --- recommend a game ---
  if (has(text, ["recommend", "should i play", "what to play", "посоветуй", "во что поиграть", "что поиграть"])) {
    return { text: ru
      ? "Если любишь стрелялки - попробуй CS2 (классика) или Valorant (со способностями). Если любишь стратегию и командную игру - Dota 2 или League of Legends. LoL обычно проще для новичка, чем Dota."
      : "If you like shooters, try CS2 (classic) or Valorant (with abilities). If you like strategy and teamwork, try Dota 2 or League of Legends. LoL is usually easier for beginners than Dota.",
      chips: ru ? ["Сравни CS и Valorant", "Сравни Dota и LoL"] : ["Compare CS and Valorant", "Compare Dota and LoL"] };
  }

  // --- what is esports ---
  if (has(text, ["what is esports", "что такое киберспорт"])) {
    return { text: ru ? "Киберспорт - это профессиональные соревнования по видеоиграм. За ними следят миллионы зрителей по всему миру."
                      : "Esports is the industry of professional competitive video gaming. It attracts millions of viewers worldwide." };
  }

  // --- open a section of the website ---
  const wantsToOpen = has(text, ["show", "open", "go to", "where", "покажи", "открой", "перейди", "где"]);
  if (wantsToOpen || has(text, ["video", "видео", "quiz", "квиз", "викторин"])) {
    for (const id in sectionWords) {
      if (has(text, sectionWords[id]) && (wantsToOpen || id == "videos" || id == "quiz")) {
        return { text: ru ? "Открываю раздел. Смотри на странице!" : "Opening the section. Look at the page!", go: id };
      }
    }
  }

  // --- find games and teams in the question ---
  const foundGames = findAll(words, gameInfo);
  const foundTeams = findAll(words, teamInfo);

  // compare two games
  if (foundGames.length >= 2) {
    const a = gameInfo[foundGames[0]], b = gameInfo[foundGames[1]];
    lastTopic = foundGames[1];
    let answer = ru
      ? a.title + " - " + a.genre + " от " + a.developer + " (" + a.year + "), а " + b.title + " - " + b.genre + " от " + b.developer + " (" + b.year + "). "
      : a.title + " is a " + a.genre + " by " + a.developer + " (" + a.year + "), and " + b.title + " is a " + b.genre + " by " + b.developer + " (" + b.year + "). ";
    if (a.genre == b.genre) answer += ru ? "Это игры одного жанра, но с разным стилем." : "They are the same genre, but feel different.";
    else answer += ru ? "Это совсем разные жанры." : "They are completely different genres.";
    return { text: answer, chips: gameChips };
  }

  // a team
  if (foundTeams.length > 0) {
    return { text: teamInfo[foundTeams[0]][L] };
  }

  // a game: use the found game or the last topic ("who made it?")
  let game = foundGames.length == 1 ? foundGames[0] : "";
  if (game != "") lastTopic = game;

  const asksDeveloper = has(text, ["who made", "developer", "created", "made it", "разработ", "кто сделал", "создал"]);
  const asksYear = has(text, ["when", "year", "release", "когда", "год", "вышла", "вышел"]);
  const asksTournament = has(text, ["tournament", "championship", "турнир", "чемпионат"]);
  const asksWinner = has(text, ["who won", "winner", "won", "champion", "кто выиграл", "победил", "чемпион"]);
  const asksPlayers = has(text, ["how many players", "players", "сколько игроков", "игроков"]);
  const asksMore = has(text, ["more", "details", "ещё", "еще", "подробнее", "больше"]);

  // short follow-up question about the last game ("who made it?", "когда вышла?")
  const aboutIt = words.includes("it") || words.includes("its") || has(text, ["this game", "её", "ее", "его", "эта игра", "этой игр"]);
  const followUp = asksDeveloper || asksYear || asksPlayers || asksMore || ((asksTournament || asksWinner) && aboutIt);
  if (game == "" && lastTopic != "" && followUp) {
    game = lastTopic;
  }

  if (game != "") {
    const g = gameInfo[game];
    if (asksWinner) return { text: g.winner[L], chips: gameChips };
    if (asksDeveloper) return { text: ru ? g.title + " разработала компания " + g.developer + "." : g.title + " was made by " + g.developer + ".", chips: gameChips };
    if (asksYear) return { text: ru ? g.title + " вышла в " + g.year + " году." : g.title + " was released in " + g.year + ".", chips: gameChips };
    if (asksTournament) return { text: ru ? "Главный турнир по " + g.title + " - " + g.tournament + "." : "The main " + g.title + " tournament is " + g.tournament + ".", chips: gameChips };
    if (asksPlayers) return { text: ru ? "В " + g.title + " играют две команды: " + g.players + "." : "In " + g.title + " two teams play " + g.players + ".", chips: gameChips };
    if (asksMore) return { text: g.more[L], chips: gameChips };
    return { text: g.about[L], chips: gameChips };
  }

  // --- general questions without a game ---
  if (asksWinner && has(text, ["international", "интернешнл"])) return { text: gameInfo.dota.winner[L] };
  if (asksWinner && has(text, ["worlds"])) return { text: gameInfo.lol.winner[L] };
  if (has(text, ["international", "интернешнл"])) {
    return { text: ru ? "The International - чемпионат мира по Dota 2, проводится с 2011 года. Известен самыми большими призовыми в истории киберспорта."
                      : "The International is the world championship of Dota 2, held since 2011. It is famous for the biggest prize pools in esports history." };
  }
  if (asksTournament || has(text, ["event"])) {
    return { text: ru ? "Самый крупный турнир - The International (Dota 2). Ещё есть CS Majors и BLAST Premier, VALORANT Champions и LoL Worlds."
                      : "The largest tournament is The International (Dota 2). Others are the CS Majors and BLAST Premier, VALORANT Champions and LoL Worlds." };
  }
  if (has(text, ["team", "команд"])) {
    return { text: ru ? "Самые популярные команды: Team Spirit, NAVI, G2 Esports и Fnatic. Про какую рассказать?"
                      : "The most popular teams are Team Spirit, NAVI, G2 Esports and Fnatic. Which one do you want to know about?",
             chips: ["Team Spirit", "NAVI", "G2", "Fnatic"] };
  }
  if (has(text, ["game", "игр"])) {
    return { text: ru ? "На сайте есть Dota 2, CS2, Valorant и League of Legends. Про какую рассказать?"
                      : "On this site: Dota 2, CS2, Valorant and League of Legends. Which one do you want to know about?",
             chips: ["Dota 2", "CS2", "Valorant", "League of Legends"] };
  }
  if (has(text, ["esport", "киберспорт"])) {
    return { text: ru ? "Киберспорт - это профессиональные соревнования по видеоиграм. За ними следят миллионы зрителей по всему миру."
                      : "Esports is the industry of professional competitive video gaming. It attracts millions of viewers worldwide." };
  }

  // --- the agent does not understand ---
  return { text: ru
    ? "Извини, я не понял вопрос. Я знаю про Dota 2, CS2, Valorant, LoL, команды и турниры. Попробуй одну из подсказок ниже."
    : "Sorry, I didn't understand. I know about Dota 2, CS2, Valorant, LoL, teams and tournaments. Try one of the suggestions below.",
    chips: startChips };
}


/* ---------- 5. The chat on the page ---------- */

function addMessage(text, cls) {
  const log = document.getElementById("chatLog");
  const p = document.createElement("p");
  p.className = cls;
  p.innerText = text;
  log.appendChild(p);
  log.scrollTop = log.scrollHeight;
  return p;
}

// show suggested questions under the chat
function showChips(chips) {
  const box = document.getElementById("quick");
  if (!chips) return;
  box.innerHTML = "";
  chips.forEach(function (c) {
    const b = document.createElement("button");
    b.innerText = c;
    b.onclick = function () { ask(c); };
    box.appendChild(b);
  });
}

function chat() {
  const field = document.getElementById("userInput");
  const question = field.value.trim();
  if (question == "") return;

  addMessage("You: " + question, "user-msg");
  field.value = "";

  const reply = getReply(question);

  // the agent "types" for a moment before answering
  const typing = addMessage(isRussian(question) ? "Агент печатает..." : "Agent is typing...", "agent-msg typing");
  setTimeout(function () {
    typing.remove();
    addMessage("Agent: " + reply.text, "agent-msg");
    document.getElementById("response").innerText = "Agent: " + reply.text;
    showChips(reply.chips);
    if (reply.go) document.getElementById(reply.go).scrollIntoView();
  }, 500 + Math.min(reply.text.length * 5, 900));
}

// for suggestion buttons
function ask(question) {
  document.getElementById("userInput").value = question;
  chat();
}

// send with Enter key
document.getElementById("userInput").addEventListener("keydown", function (e) {
  if (e.key == "Enter") chat();
});


/* ---------- 6. Feedback form ---------- */

function sendFeedback() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const topic = document.getElementById("topic").value;
  const message = document.getElementById("message").value.trim();
  const result = document.getElementById("feedbackText");

  if (name == "" || message == "") {
    result.style.color = "#f23f37";
    result.innerText = "Please enter your name and message.";
    return;
  }
  if (email != "" && !email.includes("@")) {
    result.style.color = "#f23f37";
    result.innerText = "Please enter a correct email.";
    return;
  }

  result.style.color = "#fffe3e";
  result.innerText = "Thank you, " + name + "! Your message (" + topic + ") was sent.";
  document.getElementById("name").value = "";
  document.getElementById("email").value = "";
  document.getElementById("message").value = "";
}
