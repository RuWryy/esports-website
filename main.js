// main.js - interactive parts of the website
// (the AI agent is in agent.js)

/* ========== 1. Background video on the main screen ========== */
// Real moments from tournament finals, played from YouTube.
// YouTube works only when the site is opened from a web server
// (hosting or Live Server), not as a file (file:///...).
// If YouTube can't play, the main screen shows a photo of the IEM Katowice arena.

const clips = [
  { id: "B0m-QqR4_bg", start: 1415, end: 1450, text: "NAVI - champions of PGL CS2 Major Copenhagen 2024" },
  { id: "g3NcF5Uv-w4", start: 662, end: 674, text: "T1 - champions of LoL Worlds 2023" },
  { id: "yk_G-AVNIik", start: 1660, end: 1720, text: "VALORANT Champions Paris 2025 - Grand Final" },
  { id: "oTmQ0sQydqg", start: 876, end: 925, text: "Team Spirit win The International 2021" }
];

let currentClip = 0;
let ytPlayer = null;
const dots = document.getElementById("dots");

// one dot for each clip
for (let i = 0; i < clips.length; i++) {
  const dot = document.createElement("span");
  dot.onclick = function () { playClip(i); };
  dots.appendChild(dot);
}

function playClip(n) {
  currentClip = n;
  document.getElementById("clipInfo").innerText = clips[n].text;
  document.getElementById("watchFull").href = "https://www.youtube.com/watch?v=" + clips[n].id;
  for (let i = 0; i < dots.children.length; i++) {
    dots.children[i].className = (i == n) ? "on" : "";
  }
  ytPlayer.loadVideoById({ videoId: clips[n].id, startSeconds: clips[n].start, endSeconds: clips[n].end });
}

// no video: keep the photo and hide the video controls
function showPhoto() {
  document.getElementById("ytBg").style.display = "none";
  document.querySelector(".hero-controls").style.display = "none";
}

// the YouTube library calls this function when it is loaded
function onYouTubeIframeAPIReady() {
  ytPlayer = new YT.Player("ytBg", {
    host: "https://www.youtube-nocookie.com",
    playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, disablekb: 1, iv_load_policy: 3, fs: 0 },
    events: {
      onReady: function () {
        ytPlayer.mute();
        playClip(0);
      },
      onStateChange: function (e) {
        if (e.data == YT.PlayerState.PLAYING) {
          document.querySelector(".hero-controls").style.display = "flex";
        }
        // go to the next clip only when this clip really reached its end
        if (e.data == YT.PlayerState.ENDED && ytPlayer.getCurrentTime() >= clips[currentClip].end - 2) {
          playClip((currentClip + 1) % clips.length);
        }
      },
      onError: showPhoto
    }
  });
}

// the video fades in only while the chosen moment is playing,
// the rest of the time the photo of the arena is shown
setInterval(function () {
  if (!ytPlayer || !ytPlayer.getPlayerState) return;
  const time = ytPlayer.getCurrentTime();
  const showVideo = time >= clips[currentClip].start - 1 && time <= clips[currentClip].end + 1;
  document.getElementById("ytBg").classList.toggle("on", showVideo);
}, 300);

if (location.protocol == "file:") {
  showPhoto();
} else {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

// pause / play button
document.getElementById("pauseBtn").onclick = function () {
  const playing = ytPlayer.getPlayerState() == YT.PlayerState.PLAYING;
  if (playing) ytPlayer.pauseVideo(); else ytPlayer.playVideo();
  this.innerHTML = playing ? "&#9654;" : "&#10074;&#10074;";
};


/* ========== 2. Animations when scrolling ========== */

const revealBlocks = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll("nav a");
let countersDone = false;

function onScroll() {
  // show blocks when they come into view
  revealBlocks.forEach(function (block) {
    if (block.getBoundingClientRect().top < window.innerHeight - 80) {
      block.classList.add("visible");
    }
  });

  // highlight the menu item of the current section
  let current = "";
  sections.forEach(function (sec) {
    if (sec.getBoundingClientRect().top < 150) current = sec.id;
  });
  navLinks.forEach(function (link) {
    link.classList.toggle("active", link.getAttribute("href") == "#" + current);
  });

  // "back to top" button
  document.getElementById("toTop").style.display = window.scrollY > 600 ? "block" : "none";

  // start counters when facts are visible
  const facts = document.querySelector(".facts");
  if (!countersDone && facts.getBoundingClientRect().top < window.innerHeight) {
    countersDone = true;
    startCounters();
  }
}

window.addEventListener("scroll", onScroll);
onScroll();


/* ========== 3. Counting numbers ========== */

function startCounters() {
  document.querySelectorAll(".num").forEach(function (el) {
    const target = Number(el.dataset.to);
    const before = el.dataset.before || "";
    const after = el.dataset.after || "";
    let value = 0;
    const step = Math.ceil(target / 60);

    const timer = setInterval(function () {
      value += step;
      if (value >= target) {
        value = target;
        clearInterval(timer);
      }
      el.innerText = before + value + after;
    }, 25);
  });
}


/* ========== 4. Games: filter and "read more" window ========== */

function filterGames(genre, button) {
  document.querySelectorAll(".card").forEach(function (card) {
    if (genre == "all" || card.dataset.genre == genre) {
      card.classList.remove("hidden");
    } else {
      card.classList.add("hidden");
    }
  });
  document.querySelectorAll(".filters button").forEach(function (b) { b.classList.remove("on"); });
  button.classList.add("on");
}

const games = {
  dota: {
    title: "Dota 2",
    tag: "MOBA",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/The_International_2018_%2830302303908%29.jpg/1280px-The_International_2018_%2830302303908%29.jpg",
    text: "Two teams of five players choose heroes and fight on one map. The goal is to destroy the enemy's main building, the Ancient. Dota 2 is known as one of the most difficult games to master.",
    info: [["Developer", "Valve"], ["Release", "2013"], ["Players", "5 vs 5"], ["Heroes", "120+"], ["Main tournament", "The International"]]
  },
  cs: {
    title: "Counter-Strike 2",
    tag: "Tactical shooter",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/IEM_Katowice_Major_2019.jpg/1280px-IEM_Katowice_Major_2019.jpg",
    text: "Terrorists try to plant a bomb and counter-terrorists try to stop them. Every round players buy weapons with money they earned. CS2 replaced CS:GO in 2023.",
    info: [["Developer", "Valve"], ["Release", "2023"], ["Players", "5 vs 5"], ["Match", "first to 13 rounds"], ["Main tournaments", "Majors, BLAST Premier"]]
  },
  valorant: {
    title: "Valorant",
    tag: "Tactical shooter",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Valorant_Champions_Los_Angeles_2023.jpg/1280px-Valorant_Champions_Los_Angeles_2023.jpg",
    text: "A shooter similar to Counter-Strike, but every player chooses an agent with special abilities: smoke, flashes, healing and others. Agents have roles: duelists, controllers, initiators and sentinels.",
    info: [["Developer", "Riot Games"], ["Release", "2020"], ["Players", "5 vs 5"], ["Roles", "4"], ["Main tournament", "VALORANT Champions"]]
  },
  lol: {
    title: "League of Legends",
    tag: "MOBA",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/LOL2016WorldsFinalsArena.jpg/1280px-LOL2016WorldsFinalsArena.jpg",
    text: "One of the most popular games in the world. Each team has five roles: top, jungle, mid, ADC and support. Its World Championship is one of the most watched esports events.",
    info: [["Developer", "Riot Games"], ["Release", "2009"], ["Players", "5 vs 5"], ["Trophy", "Summoner's Cup"], ["Main tournament", "Worlds"]]
  }
};

function openGame(key) {
  const g = games[key];
  document.getElementById("mTitle").innerText = g.title;
  document.getElementById("mTag").innerText = g.tag;
  document.getElementById("mText").innerText = g.text;
  document.getElementById("mImg").src = g.img;

  let rows = "";
  for (let i = 0; i < g.info.length; i++) {
    rows += "<tr><td>" + g.info[i][0] + "</td><td>" + g.info[i][1] + "</td></tr>";
  }
  document.getElementById("mTable").innerHTML = rows;
  document.getElementById("gameModal").classList.add("open");
}

function closeGame(e) {
  // close only when clicking the dark background or the X button
  if (!e || e.target.id == "gameModal") {
    document.getElementById("gameModal").classList.remove("open");
  }
}

document.addEventListener("keydown", function (e) {
  if (e.key == "Escape") closeGame();
});


/* ========== 5. Tournament tabs ========== */

function showTournament(n, button) {
  const panels = document.querySelectorAll(".t-panel");
  panels.forEach(function (p) { p.classList.remove("on"); });
  panels[n].classList.add("on");

  document.querySelectorAll(".tabs button").forEach(function (b) { b.classList.remove("on"); });
  button.classList.add("on");
}


/* ========== 6. Quiz ========== */

const questions = [
  { q: "Which team won The International in 2021 and 2023?", answers: ["NAVI", "Team Spirit", "Fnatic", "G2 Esports"], right: 1 },
  { q: "The International is the world championship of which game?", answers: ["CS2", "Valorant", "Dota 2", "League of Legends"], right: 2 },
  { q: "Which company made Valorant?", answers: ["Valve", "Riot Games", "Blizzard", "Epic Games"], right: 1 },
  { q: "Which team won the first LoL World Championship in 2011?", answers: ["Fnatic", "Team Spirit", "NAVI", "G2 Esports"], right: 0 },
  { q: "In which year did CS2 replace CS:GO?", answers: ["2019", "2021", "2023", "2025"], right: 2 },
  { q: "How many players are in one team in these games?", answers: ["3", "4", "5", "6"], right: 2 }
];

let qNumber = 0;
let score = 0;

function showQuestion() {
  const item = questions[qNumber];
  document.getElementById("quizCount").innerText = "Question " + (qNumber + 1) + " of " + questions.length;
  document.getElementById("quizQuestion").innerText = item.q;
  document.getElementById("progressBar").style.width = (qNumber / questions.length * 100) + "%";
  document.getElementById("quizNext").style.display = "none";

  const box = document.getElementById("quizAnswers");
  box.innerHTML = "";
  item.answers.forEach(function (text, i) {
    const b = document.createElement("button");
    b.innerText = text;
    b.onclick = function () { checkAnswer(i); };
    box.appendChild(b);
  });
}

function checkAnswer(i) {
  const buttons = document.querySelectorAll("#quizAnswers button");
  const right = questions[qNumber].right;

  if (i == right) score++;
  else buttons[i].classList.add("wrong");
  buttons[right].classList.add("right");

  // you can answer only once
  buttons.forEach(function (b) { b.disabled = true; });
  document.getElementById("quizNext").style.display = "inline-block";
}

function nextQuestion() {
  qNumber++;
  if (qNumber < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  let comment = "";
  if (score == questions.length) comment = "Perfect! You are a real esports expert.";
  else if (score >= 4) comment = "Great result! You know a lot about esports.";
  else if (score >= 2) comment = "Not bad! Read the website again and try one more time.";
  else comment = "Looks like esports is new for you. Read the website and try again!";

  document.getElementById("progressBar").style.width = "100%";
  document.getElementById("quizCount").innerText = "Result";
  document.getElementById("quizQuestion").innerText = "Your score: " + score + " / " + questions.length + ". " + comment;
  document.getElementById("quizAnswers").innerHTML = "";

  const again = document.getElementById("quizNext");
  again.innerText = "Try again";
  again.onclick = function () {
    qNumber = 0;
    score = 0;
    again.innerText = "Next";
    again.onclick = nextQuestion;
    showQuestion();
  };
}

showQuestion();
