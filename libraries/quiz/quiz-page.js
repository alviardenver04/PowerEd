// QUIZ PAGE: the screen visitors see. Same two-panel layout as the library pages:
// setup panel on the left, a big panel on the right.
// Screens: menu -> run (one question at a time, HUD with lives / streak / XP) -> results (rank + review).
// Every control lives in exactly one place:
//   menu screen   topics (the plant loop) and the single Start button
//   setup panel   run length and game mode (hidden while a run is live)
//   run screen    answers, plus one quit button
//   results       Play again / Retry missed / Menu
// It uses the question bank in quiz/questions/*.js, the topics in categories.js and the question types in question-types/.
// Nothing is stored on a server. The visitor's own browser only remembers the last setup and the best XP.
//
// Game rules
//   Practice  instant feedback, no lives
//   Survival  3 lives, each miss costs one, zero lives ends the run
//   Exam      no feedback until the end
//   XP        100 per correct answer + 20 per streak step (streak bonus caps at +100)
(function () {
  var Q = PowerEd.quiz;
  var KEY_CFG = 'powered-quiz-settings';
  var KEY_BEST = 'powered-quiz-best';
  var MODE_IDS = ['practice', 'survival', 'exam'];

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // store(key) reads, store(key, value) writes. Never throws (private mode / blocked storage).
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function icons() { if (window.lucide && lucide.createIcons) lucide.createIcons(); }
  function fmtTime(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  function css() {
    if (document.getElementById('quiz-page-style')) return;
    var s = document.createElement('style'); s.id = 'quiz-page-style';
    s.textContent = `
/* ===== layout: two panels (kept from the libraries) ===== */
.lib.qz-lib{--ok:#16a34a;--bad:#dc2626;height:100%;display:grid;grid-template-columns:clamp(230px,22vw,320px) minmax(0,1fr);gap:16px;align-items:stretch}
.qz-lib>.lpanel{min-height:0}
.qz-side{display:flex;flex-direction:column;overflow:auto}.qz-side .libsw{flex:none}
.qz-main{display:flex;flex-direction:column;overflow:hidden;padding:0;container-type:inline-size}
.qz-body{flex:1;min-height:0;overflow:auto;padding:clamp(16px,3cqw,48px)}
.qz{width:100%;max-width:1100px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;gap:clamp(16px,2.4vh,28px)}
.qz h2{margin:0;font-size:clamp(22px,3cqw,38px);letter-spacing:-.01em;line-height:1.15}
.qz-sub{margin:8px 0 0;color:var(--muted);font-size:clamp(14.5px,1.7cqw,18px);line-height:1.5}

/* ===== setup panel ===== */
.qz-sidehead{margin:6px 0 16px}
.qz-sidehead h3{margin:0;font-size:18px}
.qz-cfg{display:grid;gap:20px}
.qz-lbrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px}
.qz-lb{display:block;font-size:14px;font-weight:500;color:var(--muted)}
.qz-lbrow .qz-lb{margin:0}
.qz-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;height:44px;box-sizing:border-box;gap:4px;padding:4px;border:1px solid var(--line);border-radius:12px;background:color-mix(in srgb,var(--ink) 4%,transparent)}
.qz-seg button{border:0;border-radius:8px;background:none;color:var(--muted);font:600 14px var(--font-sans);cursor:pointer;transition:all .2s}
.qz-seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);box-shadow:0 2px 8px color-mix(in srgb,var(--accent) 35%,transparent)}
.qz-seg button:not([aria-pressed=true]):hover{color:var(--ink)}
.qz-intro .qz-note{margin-top:-14px}
.qz-note{font-size:13.5px;color:var(--muted);line-height:1.5}.qz-note:empty{display:none}

/* ===== buttons ===== */
.qz-go{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 26px;border-radius:12px;border:1px solid var(--accent);background:var(--accent);color:var(--accent-ink);font:700 15px var(--font-sans);cursor:pointer;box-shadow:0 2px 12px color-mix(in srgb,var(--accent) 30%,transparent);transition:filter .2s,transform .1s;white-space:nowrap}
.qz-go svg{width:18px;height:18px}.qz-side .qz-go{width:100%}
.qz-go:hover{filter:brightness(1.08)}.qz-go:active{transform:scale(.98)}.qz-go:disabled{opacity:.4;cursor:default;box-shadow:none}
.qz-ghost2{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 22px;border-radius:12px;border:1px solid var(--line);background:none;color:var(--ink);font:600 15px var(--font-sans);cursor:pointer;transition:border-color .2s;white-space:nowrap}
.qz-ghost2:hover{border-color:var(--accent)}.qz-ghost2 svg{width:18px;height:18px}
.qz-row{display:flex;flex-wrap:wrap;gap:10px}

/* ===== intro screen: a tiny process loop. Each topic is a piece of plant equipment; energize it to put it in the quiz ===== */
.qz-intro{position:relative;margin:auto 0;padding:clamp(28px,6vh,72px) clamp(16px,3cqw,48px);border-radius:22px;border:1px solid var(--line);overflow:hidden;display:grid;justify-items:center;text-align:center;gap:clamp(22px,4vh,40px);isolation:isolate}
.qz-intro::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:32px 32px;opacity:.55;-webkit-mask-image:radial-gradient(ellipse at 50% 55%,#000 5%,transparent 72%);mask-image:radial-gradient(ellipse at 50% 55%,#000 5%,transparent 72%)}
.qz-kicker{display:inline-flex;align-items:center;gap:8px;font:600 12px var(--font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.qz-kicker i{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 60%,transparent);animation:qzbeat 2s infinite}
.qz-intro h2{font-size:clamp(28px,5cqw,60px);line-height:1.05;letter-spacing:-.03em;margin:10px 0 0;max-width:12em}
.qz-intro .qz-sub{margin:12px auto 0;max-width:30em}
.qz-line{display:flex;align-items:center;width:100%;max-width:820px}
.qz-pipe{position:relative;flex:1 1 0;min-width:14px;height:12px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--ink) 12%,transparent);border:1px solid var(--line);box-sizing:border-box}
.qz-pipe.stub{flex:.45 1 0}
.qz-pipe::after{content:"";position:absolute;inset:0;opacity:0;transition:opacity .35s;background:repeating-linear-gradient(90deg,var(--accent) 0 12px,transparent 12px 24px);animation:qzflow .9s linear infinite}
.qz-pipe.on::after{opacity:.85}
.qz-node{flex:none;display:grid;justify-items:center;gap:12px;width:clamp(78px,16cqw,132px);padding:0;border:0;background:none;color:var(--muted);font:600 clamp(13px,1.5cqw,16px) var(--font-sans);cursor:pointer;transition:color .3s}
.qz-ico{position:relative;width:clamp(64px,10cqw,104px);height:clamp(64px,10cqw,104px);border-radius:50%;display:grid;place-items:center;background:var(--bg);border:2px dashed var(--line);transition:all .35s}
.qz-ico svg{width:46%;height:46%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.qz-ico::after{content:"";position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:var(--line);border:2px solid var(--bg);transition:all .35s}
.qz-node:hover .qz-ico{border-color:var(--accent)}
.qz-node:focus-visible .qz-ico{outline:2px solid var(--accent);outline-offset:4px}
.qz-node[aria-pressed=true]{color:var(--ink)}
.qz-node[aria-pressed=true] .qz-ico{color:var(--accent);border:2px solid var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--bg));box-shadow:0 0 0 6px color-mix(in srgb,var(--accent) 10%,transparent),0 0 36px color-mix(in srgb,var(--accent) 28%,transparent)}
.qz-node[aria-pressed=true] .qz-ico svg{animation:qzhum 3s ease-in-out infinite}
.qz-node[aria-pressed=true] .qz-ico::after{background:var(--ok);box-shadow:0 0 10px var(--ok)}
.qz-node.empty{opacity:.55}
.qz-intro .qz-go{height:54px;padding:0 34px;font-size:16px;border-radius:99px}
@keyframes qzflow{to{background-position:24px 0}}
@keyframes qzhum{50%{transform:scale(1.07) rotate(-3deg)}}
@keyframes qzbeat{70%{box-shadow:0 0 0 9px transparent}100%{box-shadow:0 0 0 0 transparent}}

/* ===== question screen: question on top, answers fill the rest ===== */
.qz-top{display:flex;align-items:center;gap:16px}
.qz-count{font:600 14px var(--font-mono);color:var(--muted);white-space:nowrap}.qz-count b{color:var(--ink)}
.qz-segs{flex:1;min-width:40px;display:flex;gap:3px;height:6px}
.qz-segs i{flex:1;min-width:2px;border-radius:99px;background:color-mix(in srgb,var(--ink) 14%,transparent);transition:background .3s}
.qz-segs i.done{background:var(--accent);opacity:.55}.qz-segs i.ok{background:var(--ok)}.qz-segs i.no{background:var(--bad)}.qz-segs i.cur{background:var(--accent)}
.qz-x{flex:none;width:32px;height:32px;border-radius:10px;border:1px solid var(--line);background:none;color:var(--muted);display:grid;place-items:center;cursor:pointer;transition:all .2s}
.qz-x:hover{color:var(--ink);border-color:var(--accent)}.qz-x svg{width:16px;height:16px}
.qz-play{margin:auto 0;padding-bottom:clamp(0px,8vh,90px);display:grid;gap:clamp(18px,3.4vh,36px)}
.qz-q small{display:block;margin-bottom:10px;font:600 12px var(--font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}
.qz-qtext{margin:0;font-size:clamp(20px,3cqw,36px);line-height:1.28;font-weight:650;letter-spacing:-.015em;max-width:34em}
.qz-qbox{display:grid;grid-template-columns:1fr;gap:clamp(10px,1.4vh,14px);align-content:start}.qz-qbox>p{display:none}
.qz-qbox button{display:flex;align-items:center;gap:14px;width:100%;height:auto;min-height:clamp(54px,9vh,92px);text-align:left;margin:0;padding:clamp(10px,1.4vh,16px) clamp(12px,1.6cqw,20px);border-radius:14px;border:1px solid var(--line);background:color-mix(in srgb,var(--ink) 4%,transparent);color:var(--ink);font:500 clamp(15px,1.8cqw,20px)/1.35 var(--font-sans);cursor:pointer;transition:border-color .2s,background .2s,transform .15s}
.qz-qbox button .qz-k{flex:none;width:clamp(28px,3cqw,38px);height:clamp(28px,3cqw,38px);border-radius:10px;display:grid;place-items:center;font:600 14px var(--font-mono);background:color-mix(in srgb,var(--ink) 8%,transparent);color:var(--muted);transition:all .2s}
.qz-qbox button:hover:not(:disabled){border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,transparent)}
.qz-qbox button:hover:not(:disabled) .qz-k{background:var(--accent);color:var(--accent-ink)}
.qz-qbox button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.qz-qbox button:disabled{cursor:default}
.qz-qbox button.right{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,transparent)}.qz-qbox button.right .qz-k{background:var(--ok);color:#fff}
.qz-qbox button.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,transparent)}.qz-qbox button.wrong .qz-k{background:var(--bad);color:#fff}
.qz-qbox button.picked{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent)}.qz-qbox button.picked .qz-k{background:var(--accent);color:var(--accent-ink)}
.qz-qbox button:disabled:not(.right):not(.wrong):not(.picked){opacity:.5}
/* wide panel: answers in two columns */
@container (min-width:680px){.qz-qbox{grid-template-columns:1fr 1fr}}

/* feedback bar: pinned under the question area, so "Next" never scrolls out of view */
.qz-foot{flex:none;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;padding-block:12px;padding-inline:max(clamp(16px,3cqw,48px),calc((100% - 1100px)/2 + clamp(16px,3cqw,48px)));border-top:1px solid var(--line);animation:qzin .25s ease}
.qz-foot[hidden]{display:none}
.qz-foot.ok{border-top-color:color-mix(in srgb,var(--ok) 55%,var(--line));background:color-mix(in srgb,var(--ok) 8%,var(--bg))}
.qz-foot.no{border-top-color:color-mix(in srgb,var(--bad) 55%,var(--line));background:color-mix(in srgb,var(--bad) 7%,var(--bg))}
.qz-foot .qz-ic{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#fff}.qz-foot .qz-ic svg{width:18px;height:18px}
.qz-foot.ok .qz-ic{background:var(--ok)}.qz-foot.no .qz-ic{background:var(--bad)}
.qz-foot b{display:block;font-size:15.5px}
.qz-foot p,.qz-foot .qz-ans{margin:2px 0 0;display:block;color:var(--muted);line-height:1.45;font-size:14px}
.qz-foot .qz-ans b{display:inline;font-size:inherit;color:var(--ink)}
.qz-foot .qz-go{height:42px;padding:0 20px}
@keyframes qzin{from{opacity:0;transform:translateY(8px)}}

/* ===== results: score, what to do next, what you missed ===== */
.qz-res{display:flex;align-items:center;gap:clamp(18px,3cqw,40px);flex-wrap:wrap}
.qz-ring{--p:0;position:relative;flex:none;width:clamp(96px,12cqw,140px);height:clamp(96px,12cqw,140px);border-radius:50%;background:conic-gradient(var(--accent) calc(var(--p)*1%),color-mix(in srgb,var(--ink) 14%,transparent) 0);display:grid;place-items:center}
.qz-ring::before{content:"";position:absolute;inset:9px;border-radius:50%;background:var(--bg)}
.qz-ring b{position:relative;font:600 clamp(20px,2.4cqw,30px) var(--font-mono)}
.qz-resbody{flex:1 1 300px;min-width:0}
.qz-meta{margin:6px 0 0;font:500 13.5px var(--font-mono);color:var(--muted)}
.qz-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.qz-tag{padding:4px 10px;border-radius:99px;border:1px solid var(--line);font-size:13px;color:var(--muted)}.qz-tag b{color:var(--ink);font-family:var(--font-mono);font-weight:600;margin-left:4px}
.qz-resbody .qz-row{margin-top:16px}
.qz-lbrow{margin-top:4px}
.qz-rev{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:12px;align-items:start}
.qz-rev>div{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:14px;border:1px solid var(--line);font-size:14.5px}
.qz-rev>div.ok{border-color:color-mix(in srgb,var(--ok) 45%,var(--line))}.qz-rev>div.no{border-color:color-mix(in srgb,var(--bad) 45%,var(--line))}
.qz-rev .qz-hd{display:flex;align-items:center;gap:8px;min-width:0}
.qz-rev .qz-ic{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff}
.qz-rev>div.ok .qz-ic{background:var(--ok)}.qz-rev>div.no .qz-ic{background:var(--bad)}.qz-rev .qz-ic svg{width:13px;height:13px}
.qz-rev .qz-cat{font:600 11px var(--font-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qz-rev b{font-weight:600;line-height:1.35}
.qz-rev small{color:var(--muted);font-size:13px;line-height:1.45}.qz-rev small.qz-good{color:var(--ok)}
.qz-empty{padding:22px;border-radius:14px;border:1px dashed var(--line);color:var(--muted);text-align:center}

/* ===== game HUD ===== */
.qz-hud{display:flex;align-items:center;gap:14px;font:600 14px var(--font-mono);color:var(--ink)}
.qz-hud>span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.qz-hud svg{width:16px;height:16px}
.qz-hearts{gap:3px!important}.qz-hearts svg{width:20px;height:20px;color:var(--bad);fill:var(--bad);transition:all .3s}
.qz-hearts svg.lost{fill:none;opacity:.3;transform:scale(.85)}
.qz-streak svg{color:var(--muted);transition:color .2s}.qz-streak.hot svg{color:#f59e0b;fill:#f59e0b}.qz-streak.hot{color:#f59e0b}
.qz-xp svg{color:var(--accent)}
.qz-bump{animation:qzbump .35s ease}
@keyframes qzbump{40%{transform:scale(1.25)}}
.qz-gain{margin-left:8px;color:var(--ok);font:600 13px var(--font-mono)}
.qz-lib.live .qz-cfgbox{display:none}
.qz-lib.live .qz-side{max-height:none}
#qz-mode button{font-size:13px}

/* ===== small screens: stacked, setup folds away during a quiz ===== */
@media (max-width:900px){
  .lib.qz-lib{display:flex;flex-direction:column;gap:12px}
  .qz-side{flex:none;max-height:46%}
  .qz-main{flex:1;min-height:0}
}
@media (max-width:560px){
  .qz-foot{grid-template-columns:auto minmax(0,1fr)}
  .qz-foot .qz-go{grid-column:1/-1;width:100%}
  .qz-res{justify-content:center;text-align:center}
  .qz-resbody .qz-row,.qz-tags{justify-content:center}
}
@media (prefers-reduced-motion:reduce){.qz-lib *,.qz-lib *::after,.qz-lib *::before{transition:none!important;animation:none!important}}
`;
    document.head.appendChild(s);
  }

  PowerEd.pages = PowerEd.pages || {};
  PowerEd.pages.quiz = {
    mount: function (el) {
      css();
      // Make this page look like the library pages: switcher + settings panel on the left, a big panel on the right.
      var sec = el.closest('section'), wrap = el.parentNode, sw = wrap.querySelector('.libsw');
      sec.className = 'lib-page qz-page'; el.remove();
      var lib = document.createElement('div'); lib.className = 'lib qz-lib';
      lib.innerHTML = '<aside class="lpanel tree qz-side"></aside><section class="lpanel qz-main"><div class="qz-body"><div class="qz"></div></div><div class="qz-foot" hidden></div></section>';
      wrap.append(lib);
      var side = lib.querySelector('.qz-side'), body = lib.querySelector('.qz-body'), root = lib.querySelector('.qz'), foot = lib.querySelector('.qz-foot');
      if (sw) side.append(sw);
      var cfgBox = document.createElement('div'); cfgBox.className = 'qz-cfgbox'; side.append(cfgBox);

      // ---- settings (remembered in this browser) ----
      var COUNTS = [5, 10, 20, 0];   // 0 = all
      var saved = store(KEY_CFG) || {};
      var cfg = { cats: null, count: COUNTS.indexOf(saved.count) >= 0 ? saved.count : 10, mode: MODE_IDS.indexOf(saved.mode) >= 0 ? saved.mode : 'practice' };
      if (saved.cats && saved.cats.length) {
        cfg.cats = saved.cats.filter(function (id) { return Q.categories[id]; });
        if (!cfg.cats.length) cfg.cats = null;
      }
      function saveCfg() { store(KEY_CFG, { cats: cfg.cats, count: cfg.count, mode: cfg.mode }); }
      var key = null;

      function usable(cats) { return Q.questions.filter(function (q) { return (!cats || cats.indexOf(q.category) >= 0) && Q.types[q.type]; }); }
      function countIn(cats) { return usable(cats).length; }
      function resetFoot() { foot.hidden = true; foot.innerHTML = ''; foot.className = 'qz-foot'; }

      // ---- menu screen: a small process loop, one piece of equipment per topic ----
      var ICONS = {   // simple line drawings; a topic without its own drawing gets the bolt
        equipments: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.6"/><path d="M12 10.4V5.5M13.4 12.8l4.2 2.5M10.6 12.8l-4.2 2.5M7 21h10"/>',
        instruments: '<circle cx="12" cy="12" r="9"/><path d="M12 12l4.2-4.2"/><circle cx="12" cy="12" r="1.2"/><path d="M5.6 12h1.4M12 5.6V7M18.4 12H17"/>',
        valves: '<path d="M4 8.5l8 3.5-8 3.5zM20 8.5L12 12l8 3.5z"/><path d="M12 12V5M8.5 5h7M2 12h2M20 12h2"/>',
        _: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'
      };
      function toggleCat(id) {
        var k = cfg.cats.indexOf(id); if (k >= 0) cfg.cats.splice(k, 1); else cfg.cats.push(id);
        saveCfg(); paintLoop();
      }
      function paintLoop() {
        var nodes = root.querySelectorAll('.qz-node'), pipes = root.querySelectorAll('.qz-pipe'), n = nodes.length, on = [];
        nodes.forEach(function (nd, k) { on[k] = cfg.cats.indexOf(nd.dataset.id) >= 0; nd.setAttribute('aria-pressed', on[k]); });
        pipes.forEach(function (p, k) {   // pipe k sits before node k; the last one sits after the last node
          var left = k > 0 ? on[k - 1] : on[0], right = k < n ? on[k] : on[n - 1];
          p.classList.toggle('on', k === 0 ? on[0] : k === n ? on[n - 1] : left && right);
        });
        var none = countIn(cfg.cats) === 0;
        root.querySelector('#qz-start').disabled = none;
        root.querySelector('#qz-note').textContent = none ? 'Energize at least one system to start.' : '';
      }
      function idle() {
        key = null; lib.classList.remove('live'); resetFoot(); body.scrollTop = 0;
        var ids = Object.keys(Q.categories); if (!cfg.cats) cfg.cats = ids.slice();
        var line = '<span class="qz-pipe stub"></span>' + ids.map(function (id, k) {
          return '<button class="qz-node' + (countIn([id]) ? '' : ' empty') + '" type="button" data-id="' + esc(id) + '" aria-pressed="false"><span class="qz-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[id] || ICONS._) + '</svg></span><span>' + esc(Q.categories[id].name) + '</span></button>' +
            '<span class="qz-pipe' + (k === ids.length - 1 ? ' stub' : '') + '"></span>';
        }).join('');
        var best = store(KEY_BEST);
        root.innerHTML =
          '<div class="qz-intro"><div><span class="qz-kicker"><i></i>Plant check</span><h2>Ready to run the plant?</h2><p class="qz-sub">Energize a system. Test what you know.</p>' +
          (best ? '<p class="qz-meta">Best run: ' + best + ' XP</p>' : '') + '</div>' +
          '<div class="qz-line">' + line + '</div>' +
          '<button class="qz-go" id="qz-start" type="button"><i data-lucide="power"></i>Start up</button><div class="qz-note" id="qz-note"></div></div>';
        root.querySelectorAll('.qz-node').forEach(function (nd) { nd.onclick = function () { toggleCat(nd.dataset.id); }; });
        root.querySelector('#qz-start').onclick = function () { play(); };
        paintLoop(); icons();
      }

      // ---- setup panel: run length and game mode only (topics live on the menu, Start lives on the menu) ----
      var MODES = [
        ['practice', 'Practice', 'Instant feedback after every question. No pressure.'],
        ['survival', 'Survival', '3 lives. Every miss costs one. Lose them all and the run ends.'],
        ['exam', 'Exam', 'No feedback while you answer. Everything is revealed at the end.']
      ];
      function setup() {
        cfgBox.innerHTML =
          '<div class="qz-sidehead"><h3>Setup</h3></div>' +
          '<div class="qz-cfg">' +
          '<div><span class="qz-lb" style="margin-bottom:10px">Questions</span><div class="qz-seg" id="qz-count"></div></div>' +
          '<div><span class="qz-lb" style="margin-bottom:10px">Mode</span><div class="qz-seg" id="qz-mode"></div><div class="qz-note" id="qz-modenote" style="margin-top:8px"></div></div></div>';
        var seg = cfgBox.querySelector('#qz-count'), modeSeg = cfgBox.querySelector('#qz-mode'), modeNote = cfgBox.querySelector('#qz-modenote');
        function pressed(box, test) { box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', test(x)); }); }
        COUNTS.forEach(function (n) {
          var c = document.createElement('button'); c.type = 'button'; c.textContent = n ? n : 'All'; c.setAttribute('aria-pressed', cfg.count === n);
          c.onclick = function () { cfg.count = n; pressed(seg, function (x) { return x === c; }); saveCfg(); };
          seg.append(c);
        });
        function paintMode() { MODES.forEach(function (m) { if (m[0] === cfg.mode) modeNote.textContent = m[2]; }); }
        MODES.forEach(function (m) {
          var c = document.createElement('button'); c.type = 'button'; c.textContent = m[1]; c.setAttribute('aria-pressed', cfg.mode === m[0]);
          c.onclick = function () { cfg.mode = m[0]; pressed(modeSeg, function (x) { return x === c; }); paintMode(); saveCfg(); };
          modeSeg.append(c);
        });
        paintMode(); saveCfg();
      }

      // random questions (or a given list); the answer choices are shuffled too, and the right answer's position follows
      function pick(source) {
        var pool = shuffle(source || usable(cfg.cats));
        if (!source && cfg.count) pool = pool.slice(0, cfg.count);
        return pool.map(function (q) {
          if (q.type !== 'multiple-choice') return q;
          var order = shuffle(q.options.map(function (_, i) { return i; }));
          return Object.assign({}, q, { options: order.map(function (i) { return q.options[i]; }), answer: order.indexOf(q.answer) });
        });
      }

      // ---- the run ----
      // play()            a new random run from the current setup
      // play(list)        replay a given list (used by "Retry missed")
      function play(source) {
        var list = pick(source), i = 0, score = 0, xp = 0, streak = 0, topStreak = 0, lives = 3, dead = false, log = [], t0 = Date.now(),
            exam = cfg.mode === 'exam', surv = cfg.mode === 'survival';
        if (!list.length) { idle(); return; }
        lib.classList.add('live');

        function hudHtml() {
          if (exam) return '';
          var h = '';
          if (surv) { h += '<span class="qz-hearts" aria-label="' + lives + ' lives left">'; for (var k = 0; k < 3; k++) h += '<i data-lucide="heart"' + (k < lives ? '' : ' class="lost"') + '></i>'; h += '</span>'; }
          return h + '<span class="qz-streak' + (streak >= 2 ? ' hot' : '') + '" title="Streak"><i data-lucide="flame"></i><b>' + streak + '</b></span>' +
            '<span class="qz-xp" title="XP"><i data-lucide="zap"></i><b>' + xp + '</b></span>';
        }

        function show() {
          var q = list[i], t = Q.types[q.type], cat = Q.categories[q.category], answered = false, moved = false, mc = q.type === 'multiple-choice';
          resetFoot(); body.scrollTop = 0;
          var segs = list.map(function (_, k) { var r = log[k]; return '<i class="' + (r ? (exam ? 'done' : r.ok ? 'ok' : 'no') : k === i ? 'cur' : '') + '"></i>'; }).join('');
          root.innerHTML =
            '<div class="qz-top">' +
            '<div class="qz-segs" role="progressbar" aria-label="Question ' + (i + 1) + ' of ' + list.length + '" aria-valuemin="0" aria-valuemax="' + list.length + '" aria-valuenow="' + i + '">' + segs + '</div>' +
            '<div class="qz-hud">' + hudHtml() + '</div>' +
            '<button class="qz-x" id="qz-end" type="button" title="Quit run" aria-label="Quit run"><i data-lucide="x"></i></button></div>' +
            '<div class="qz-play"><div class="qz-q"><small>' + esc(cat ? cat.name : 'Question') + '</small><h3 class="qz-qtext"></h3></div><div class="qz-qbox"></div>' +
            '</div>';
          root.querySelector('.qz-qtext').textContent = q.text;
          var box = root.querySelector('.qz-qbox'), segEls = root.querySelectorAll('.qz-segs i'), hud = root.querySelector('.qz-hud');
          root.querySelector('#qz-end').onclick = function () { if (log.length) finish(true); else idle(); };

          function go() { if (moved) return; moved = true; next(); }

          t.render(q, box, function (ans) {
            if (answered) return; answered = true;
            var ok = !!t.check(q, ans), gain = 0;
            if (ok) { score++; streak++; topStreak = Math.max(topStreak, streak); gain = 100 + Math.min(streak - 1, 5) * 20; xp += gain; }
            else { streak = 0; if (surv) { lives--; if (lives <= 0) dead = true; } }
            log.push({ q: q, ans: ans, ok: ok });
            if (exam) {   // exam mode: lock in the pick, show nothing, move on
              box.querySelectorAll('button').forEach(function (b, k) { b.disabled = true; if (k === ans) b.classList.add('picked'); });
              segEls[i].className = 'done'; setTimeout(go, 380); return;
            }
            box.querySelectorAll('button').forEach(function (b, k) {
              b.disabled = true; if (mc) { if (k === q.answer) b.classList.add('right'); else if (k === ans) b.classList.add('wrong'); }
            });
            segEls[i].className = ok ? 'ok' : 'no';
            hud.innerHTML = hudHtml(); icons();
            var bump = hud.querySelector(ok ? '.qz-xp' : surv ? '.qz-hearts' : '.qz-streak'); if (bump) bump.classList.add('qz-bump');
            var last = dead || i + 1 >= list.length;
            foot.hidden = false; foot.className = 'qz-foot ' + (ok ? 'ok' : 'no');
            foot.innerHTML = '<div class="qz-ic"><i data-lucide="' + (ok ? 'check' : 'x') + '"></i></div><div><b>' + (ok ? 'Correct' : dead ? 'Out of lives' : 'Not quite') + (ok ? '<span class="qz-gain">+' + gain + ' XP</span>' : '') + '</b>' + (q.explanation ? '<p>' + esc(q.explanation) + '</p>' : '') + '</div>' +
              '<button class="qz-go" type="button">' + (last ? 'See results' : 'Next') + '<i data-lucide="arrow-right"></i></button>';
            var nb = foot.querySelector('.qz-go'); nb.onclick = go; nb.focus(); icons();
            var r = box.querySelector('.right'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
          if (mc) box.querySelectorAll('button').forEach(function (b, k) { b.innerHTML = '<span class="qz-k">' + String.fromCharCode(65 + k) + '</span><span>' + b.innerHTML + '</span>'; });

          key = function (e) {   // keyboard: A-D or 1-4 to answer; Enter, Space or right arrow for next
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            var onBtn = e.target && e.target.closest && e.target.closest('button');
            if (answered) {
              if (e.key === 'ArrowRight' || ((e.key === 'Enter' || e.key === ' ') && !onBtn)) { e.preventDefault(); go(); }
              return;
            }
            var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, bs = box.querySelectorAll('button');
            var n = /^[a-z]$/.test(k) ? k.charCodeAt(0) - 97 : /^[1-9]$/.test(k) ? +k - 1 : -1;
            if (n >= 0 && n < bs.length) { e.preventDefault(); bs[n].click(); }
          };
          icons();
        }

        function next() { i++; (dead || i >= list.length) ? finish(dead || i < list.length) : show(); }

        function finish(early) {
          key = null; resetFoot(); lib.classList.remove('live'); body.scrollTop = 0;
          var n = log.length, ok = score, missed = n - ok, pct = Math.round(ok / n * 100), ms = Date.now() - t0;
          var rank = pct >= 90 ? 'Plant Master' : pct >= 70 ? 'Engineer' : pct >= 50 ? 'Operator' : 'Trainee';
          var msg = dead ? 'Out of lives after ' + n + ' of ' + list.length + ' questions.' : early ? 'Run ended after ' + n + ' of ' + list.length + ' questions.' : pct >= 80 ? 'Excellent work.' : pct >= 50 ? 'Good run. A little more practice and you will have it.' : 'Keep going. Review the answers below and run it again.';
          var prev = store(KEY_BEST) || 0, record = !exam && xp > prev;
          if (record) store(KEY_BEST, xp);

          // per-topic score, only when more than one topic was asked
          var by = {}; log.forEach(function (r) { var id = r.q.category; by[id] = by[id] || { ok: 0, n: 0 }; by[id].n++; if (r.ok) by[id].ok++; });
          var ks = Object.keys(by);
          function tag(label, val) { return '<span class="qz-tag">' + esc(label) + '<b>' + esc(val) + '</b></span>'; }
          var tags = '<div class="qz-tags">' + tag('Correct', ok + '/' + n) + tag('XP', xp + (record ? ' · new best' : '')) + tag('Best streak', topStreak) + tag('Time', fmtTime(ms)) +
            (ks.length > 1 ? ks.map(function (id) { var c = Q.categories[id]; return tag(c ? c.name : 'Other', by[id].ok + '/' + by[id].n); }).join('') : '') + '</div>';

          root.innerHTML =
            '<div class="qz-res"><div class="qz-ring" style="--p:' + pct + '"><b>' + pct + '%</b></div><div class="qz-resbody"><h2>' + rank + '</h2>' +
            '<p class="qz-sub">' + esc(msg) + '</p>' + tags +
            '<div class="qz-row"><button class="qz-go" id="again" type="button"><i data-lucide="rotate-ccw"></i>Play again</button>' +
            (missed ? '<button class="qz-ghost2" id="retry" type="button"><i data-lucide="target"></i>Retry ' + missed + ' missed</button>' : '') +
            '<button class="qz-ghost2" id="menu" type="button"><i data-lucide="home"></i>Menu</button></div></div></div>' +
            '<div><div class="qz-lbrow"><span class="qz-lb">Review' + (missed ? ' · missed first' : '') + '</span></div><div class="qz-rev"></div></div>';

          var rev = root.querySelector('.qz-rev');
          log.slice().sort(function (a, b) { return (a.ok ? 1 : 0) - (b.ok ? 1 : 0); }).forEach(function (r) {
            var q = r.q, mc2 = q.type === 'multiple-choice', c = Q.categories[q.category], d = document.createElement('div'); d.className = r.ok ? 'ok' : 'no';
            d.innerHTML = '<div class="qz-hd"><span class="qz-ic"><i data-lucide="' + (r.ok ? 'check' : 'x') + '"></i></span><span class="qz-cat">' + esc(c ? c.name : 'Question') + '</span></div><b>' + esc(q.text) + '</b>' +
              (mc2 ? (r.ok ? '<small class="qz-good">' + esc(q.options[q.answer]) + '</small>' : '<small>Your answer: ' + esc(q.options[r.ans]) + '</small><small class="qz-good">Correct: ' + esc(q.options[q.answer]) + '</small>') : '') + (q.explanation ? '<small>' + esc(q.explanation) + '</small>' : '');
            rev.append(d);
          });
          root.querySelector('#again').onclick = function () { play(); };
          var rt = root.querySelector('#retry'); if (rt) rt.onclick = function () { play(log.filter(function (r) { return !r.ok; }).map(function (r) { return r.q; })); };
          root.querySelector('#menu').onclick = function () { idle(); };
          icons();
        }

        show();
      }

      var onKey = function (e) { if (key && !sec.hidden && !/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) key(e); };
      if (Q._kd) document.removeEventListener('keydown', Q._kd);
      Q._kd = onKey; document.addEventListener('keydown', onKey);
      setup(); idle();
    }
  };
})();