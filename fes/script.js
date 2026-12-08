document.documentElement.classList.add('js');
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// スマホのメニュー
(function () {
  var btn = document.querySelector('.bar__menu');
  var nav = document.getElementById('nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

// スマホの固定ボタン：最初の画面と登録欄が見えている間は隠す
(function () {
  var f = document.querySelector('.float');
  if (!f || !('IntersectionObserver' in window)) return;
  var seen = new Set();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
    f.classList.toggle('is-hide', seen.size > 0);
  });
  ['#top', '#entry'].forEach(function (s) { var el = document.querySelector(s); if (el) io.observe(el); });
})();

// 出てくるたびに動く：時間差表示・マーカー・QUESTのスタンプ
// 画面に入ったら is-in を付け、画面から完全に出たら外す（次に入ったとき、もう一度動く）
(function () {
  var els = document.querySelectorAll('.st, .mk, .quest');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
  var alive = false;
  var io = new IntersectionObserver(function (es) {
    alive = true;
    es.forEach(function (e) {
      if (e.intersectionRatio >= 0.2) e.target.classList.add('is-in');
      else if (!e.isIntersecting) e.target.classList.remove('is-in');
    });
  }, { threshold: [0, 0.2] });
  els.forEach(function (e) { io.observe(e); });
  setTimeout(function () { if (!alive) els.forEach(function (e) { e.classList.add('is-in'); }); }, 2500);
})();

// ハサミの境目・セクション：画面に入るたびに動く（出たら元に戻し、次に入ったときもう一度動く）
(function () {
  var els = document.querySelectorAll('.cut, .fade');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
  var alive = false;
  var io = new IntersectionObserver(function (es) {
    alive = true;
    es.forEach(function (e) {
      var need = e.target.classList.contains('cut') ? 0.9 : 0.12;
      if (e.intersectionRatio >= need) e.target.classList.add('is-in');
      else if (!e.isIntersecting) e.target.classList.remove('is-in');
    });
  }, { threshold: [0, 0.12, 0.9] });
  els.forEach(function (e) { io.observe(e); });
  setTimeout(function () { if (!alive) els.forEach(function (e) { e.classList.add('is-in'); }); }, 2500);
})();

// 最初の画面：講師4名の写真と肩書きが、右から左へ自動で切り替わり続ける
// 丸い顔写真を押すとその人に切り替わる。マウスを乗せている間・画面外・動きを減らす設定では自動で進めない
(function () {
  var hs = document.querySelector('.hs');
  if (!hs) return;
  var sl = hs.querySelectorAll('.hs__sl');
  var caps = hs.querySelectorAll('.hs__cap');
  var dots = hs.querySelectorAll('.hs__dot');
  var n = sl.length, cur = 0, timer = null, hover = false, seen = true;
  var WAIT = 3800;
  // 特別セミナー講師が未発表の間は、シルエットではなく志田先生の写真から始める
  if (window.FES_SHOW && !window.FES_SHOW.nakamura && n > 1) {
    [sl, caps, dots].forEach(function (g) { if (g[0]) g[0].classList.remove('is-on'); if (g[1]) g[1].classList.add('is-on'); });
    if (dots[0]) dots[0].setAttribute('aria-current', 'false');
    if (dots[1]) dots[1].setAttribute('aria-current', 'true');
    cur = 1;
  }
  function go(k) {
    k = (k + n) % n;
    if (k === cur) return;
    var prev = sl[cur];
    prev.classList.remove('is-on');
    prev.classList.add('is-out');
    setTimeout(function () { if (!prev.classList.contains('is-on')) prev.classList.remove('is-out'); }, 900);
    var next = sl[k];
    next.classList.remove('is-out');
    void next.offsetWidth; // 右端に戻してから入れる
    next.classList.add('is-on');
    for (var i = 0; i < n; i++) {
      caps[i] && caps[i].classList.toggle('is-on', i === k);
      if (dots[i]) { dots[i].classList.toggle('is-on', i === k); dots[i].setAttribute('aria-current', i === k ? 'true' : 'false'); }
    }
    cur = k;
  }
  function stop() { clearInterval(timer); timer = null; }
  function start() {
    stop();
    if (reduce || hover || !seen || document.hidden) return;
    timer = setInterval(function () { go(cur + 1); }, WAIT);
  }
  dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); start(); }); });
  hs.addEventListener('mouseenter', function () { hover = true; stop(); });
  hs.addEventListener('mouseleave', function () { hover = false; start(); });
  hs.addEventListener('focusin', function (e) { var kb = true; try { kb = e.target.matches(':focus-visible'); } catch (x) {} if (kb) { hover = true; stop(); } });
  hs.addEventListener('focusout', function () { hover = false; start(); });
  document.addEventListener('visibilitychange', start);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; start(); }).observe(hs);
  }
  start();
})();

// スクロールに合わせた2つの大きな動き（動きを減らす設定の人には出さない）
// ① 写真が画面いっぱいに広がる ② 4つのプログラムが画面いっぱいの文字と色で切り替わる
(function () {
  var zm = document.querySelector('.zm');
  var pg = document.getElementById('program');
  if (reduce || (!zm && !pg)) return;
  document.documentElement.classList.add('mo');
  // 文字の場面：画面に入るたびに「ドーン」と出す（完全に出たら戻して、次もう一度）
  if (zm && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        // 上端が画面の下から3分の1まで来たら出す（待たせて暗い画面が続かないように）
        if (e.isIntersecting) zm.classList.add('is-go');
        else zm.classList.remove('is-go');
      });
    }, { threshold: 0, rootMargin: '0px 0px -33% 0px' }).observe(zm);
  } else if (zm) zm.classList.add('is-go');
  var items = pg ? pg.querySelectorAll('.plist > li') : [];
  var dots = pg ? pg.querySelectorAll('.pdots button') : [];
  var nextT = pg ? pg.querySelector('.pnext__t') : null;
  var bgs = pg ? pg.querySelectorAll('.pbg figure') : [];
  // 大きな文字を1文字ずつに分ける（下から順に立ち上げるため）
  if (pg) pg.querySelectorAll('.plist__verb').forEach(function (v) {
    var t = v.textContent;
    v.setAttribute('aria-label', t);
    v.innerHTML = '';
    Array.prototype.forEach.call(t, function (c, k) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--k', k);
      s.textContent = c;
      v.appendChild(s);
    });
  });
  var cur = -1;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function prog(el) {
    var r = el.getBoundingClientRect();
    var span = el.offsetHeight - innerHeight;
    return span > 0 ? clamp(-r.top / span) : 1;
  }
  function setOn(i) {
    if (i === cur) return;
    var prev = cur;
    cur = i;
    pg.classList.remove('on-0', 'on-1', 'on-2', 'on-3');
    pg.classList.add('on-' + i);
    for (var k = 0; k < items.length; k++) {
      items[k].classList.toggle('is-on', k === i);
      if (dots[k]) dots[k].classList.toggle('is-on', k === i);
      if (bgs[k]) {
        // ひとつ前の写真は下に残し、その上で新しい写真が中央から開く
        bgs[k].classList.toggle('is-prev', k === prev);
        bgs[k].classList.toggle('is-on', k === i);
      }
    }
  }
  // 「次は〇〇」の文字
  function setNext(i) {
    if (!nextT) return;
    var nv = items[i + 1] && items[i + 1].querySelector('.plist__verb');
    nextT.textContent = nv ? '次は ' + (nv.getAttribute('aria-label') || nv.textContent) : 'このまま下へ';
  }
  // バーの満ち具合（今の項目は途中まで、前の項目は満タン）
  function setFill(x) {
    for (var k = 0; k < dots.length; k++) dots[k].style.setProperty('--f', Math.max(0, Math.min(1, x - k)).toFixed(3));
  }
  // 番号を押すと、その項目の位置まで移動
  if (pg) dots.forEach(function (d, k) {
    d.addEventListener('click', function () {
      var span = pg.offsetHeight - innerHeight;
      var y = pg.getBoundingClientRect().top + scrollY + span * (k + 0.08) / items.length;
      scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  function update() {
    ticking = false;
    if (zm) {
      var p = prog(zm);
      // 0〜0.12：「来れば 会える。学べる。」を見せる → 0.12〜0.36：文字が手前に抜ける
      // 0.22〜0.62：4人の帯が差し込む → 0.68〜0.9：「この4人に会える1日。」
      // （v8.2：暗い時間を減らすため、文字が抜けるのと帯が入るのを重ねて早めた）
      zm.style.setProperty('--a', clamp((p - 0.1) / 0.2).toFixed(4));
      var g = clamp((p - 0.12) / 0.38);
      zm.style.setProperty('--g', g.toFixed(4));
      zm.style.setProperty('--t', clamp((p - 0.56) / 0.22).toFixed(4));
    }
    if (pg && items.length) {
      var pr = pg.getBoundingClientRect();
      if (pr.top > innerHeight * 0.45 || pr.bottom < innerHeight * 0.3) {
        // 画面に来ていない間はリセットして、来たときに最初から動かす
        if (cur !== -1) {
          cur = -1;
          for (var k = 0; k < items.length; k++) {
            items[k].classList.remove('is-on');
            if (dots[k]) dots[k].classList.remove('is-on');
            if (bgs[k]) bgs[k].classList.remove('is-on', 'is-prev');
          }
        }
      } else {
        var px = prog(pg) * items.length;
        setOn(Math.min(items.length - 1, Math.floor(px)));
        setNext(cur);
        setFill(px);
      }
    }
  }
  var ticking = false;
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();
  // キーボードで隠れている項目に来たら、その項目を表に出す
  if (pg) pg.addEventListener('focusin', function (e) {
    var li = e.target.closest('.plist > li');
    if (li) setOn(Array.prototype.indexOf.call(items, li));
  });
})();

// PROGRAM一覧：スマホでは、画面の真ん中に来た行の写真を開く（パソコンはマウスを乗せたとき）
(function () {
  var rows = document.documentElement.classList.contains('mo') ? document.querySelectorAll('.steps li') : document.querySelectorAll('.plist li, .steps li');
  if (!rows.length || !('IntersectionObserver' in window)) return;
  var mq = matchMedia('(max-width: 859px)');
  var io = new IntersectionObserver(function (es) {
    if (!mq.matches) return;
    es.forEach(function (e) { e.target.classList.toggle('is-active', e.isIntersecting); });
  }, { rootMargin: '-42% 0px -42% 0px' });
  rows.forEach(function (r) { io.observe(r); });
  mq.addEventListener && mq.addEventListener('change', function () { if (!mq.matches) rows.forEach(function (r) { r.classList.remove('is-active'); }); });
})();

// トップに戻るボタン：最初の画面を過ぎたら出す
(function () {
  var t = document.querySelector('.totop');
  var hero = document.getElementById('top');
  if (!t || !hero) return;
  function check() { t.classList.toggle('is-show', window.scrollY > hero.offsetHeight * 0.8); }
  addEventListener('scroll', check, { passive: true });
  check();
  t.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();

// 講師のプロフィール：写真や名前を押すと開く（×・外側・Escで閉じる）
(function () {
  var dlg = document.getElementById('pm');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var body = dlg.querySelector('.pm__body');
  var opener = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-person]');
    if (!b) return;
    var tpl = document.getElementById('p-' + b.getAttribute('data-person'));
    if (!tpl) return;
    opener = b;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    dlg.showModal();
    dlg.scrollTop = 0;
  });
  dlg.querySelector('.pm__close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (opener) opener.focus(); });
})();

// ===== 協賛企業 =====
// 企業が決まったら、この一覧に1社1行を足し、ロゴ画像を assets/sponsors/ に置く。
// size：3＝いちばん大きく（1社）／2＝大きく／1＝標準。ページには大きさだけが出て、プラン名は出ない。
// 並び順：大きい順。同じ大きさの中では、この一覧に書いた順。
// sample:true の行は「掲載予定」の空き枠として出る（本物の企業を入れたら消す）。
var SPONSORS = window.FES_SPONSORS || [  // 完成イメージ用ページ（final.html）では sponsors_sample.js の一覧を使う
  // 書き方の例：
  // { size: 2, name: '株式会社〇〇', logo: 'assets/sponsors/xxx.png', comment: 'ひと言コメント', tryit: '当日試せるもの', floor: '7F 702', url: 'https://example.com/' },
  { size: 3, sample: true },
  { size: 2, sample: true }, { size: 2, sample: true }, { size: 2, sample: true },
  { size: 1, sample: true }, { size: 1, sample: true }, { size: 1, sample: true }, { size: 1, sample: true }, { size: 1, sample: true }
];

(function () {
  var list = document.getElementById('sp-list');
  if (!list) return;
  var items = SPONSORS.map(function (s, i) { s._i = i; return s; })
    .sort(function (a, b) { return (b.size - a.size) || (a._i - b._i); });
  var dlg = document.getElementById('spm');
  var body = dlg && dlg.querySelector('.spm__body');
  var opener = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function face(s) {
    // ロゴ（無ければ社名、空き枠なら「掲載予定」）
    if (s.sample) { var p = el('span', 'sp__ph'); p.appendChild(el('small', '', '協賛企業')); p.appendChild(el('b', '', 'ロゴ掲載予定')); return p; }
    if (s.logo) { var im = el('img'); im.src = s.logo; im.alt = s.name || ''; im.loading = 'lazy'; return im; }
    return el('span', 'sp__name', s.name || '');
  }
  function open(s, btn) {
    if (!dlg || typeof dlg.showModal !== 'function') { if (s.url) window.open(s.url, '_blank', 'noopener'); return; }
    opener = btn;
    body.innerHTML = '';
    var top = el('div', 'spm__logo'); top.appendChild(face(s)); body.appendChild(top);
    var h = el('h3', 'spm__name', s.sample ? '協賛企業（掲載準備中）' : (s.name || ''));
    h.id = 'spm-name'; body.appendChild(h);
    if (s.sample) {
      body.appendChild(el('p', 'spm__comment', '決まりしだい、会社の紹介と「当日ここで試せるもの」をここに載せます。'));
    } else {
      if (s.comment) body.appendChild(el('p', 'spm__comment', s.comment));
      var dl = el('dl', 'spm__rows');
      [['当日試せるもの', s.tryit], ['ブース', s.floor]].forEach(function (r) {
        if (!r[1]) return;
        var d = el('div'); d.appendChild(el('dt', '', r[0])); d.appendChild(el('dd', '', r[1])); dl.appendChild(d);
      });
      if (dl.children.length) body.appendChild(dl);
      if (s.url) { var a = el('a', 'spm__link', '公式サイトを見る ↗'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; body.appendChild(a); }
    }
    dlg.showModal();
  }

  // 本物の企業がまだ1社も無いあいだは、枠を出さずに「COMING SOON」の文字だけを出す（枠の仕組みは残してある）
  var hasReal = items.some(function (s) { return !s.sample; });
  if (!hasReal) {
    var lead = document.getElementById('sp-lead'); if (lead) lead.hidden = true;
    var soon = el('div', 'sp__soon');
    soon.appendChild(el('b', '', 'COMING SOON'));
    soon.appendChild(el('p', '', 'どんな企業が名古屋に集まるのか。\n発表をお楽しみに。'));
    list.appendChild(soon);
    var fs0 = document.getElementById('foot-sp');
    if (fs0) { fs0.querySelector('.foot__sprow').appendChild(el('span', 'foot__spsoon', 'COMING SOON')); fs0.hidden = false; }
    return;
  }

  var rows = {};
  items.forEach(function (s, k) {
    var row = rows[s.size];
    if (!row) { row = rows[s.size] = el('div', 'sp__row sp__row--' + s.size); list.appendChild(row); }
    var b = el('button', 'sp__it' + (s.sample ? ' is-sample' : ''));
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', (s.sample ? '協賛企業（掲載予定）' : (s.name || '協賛企業')) + 'の紹介を開く');
    b.style.setProperty('--d', (k * 0.07).toFixed(2) + 's');
    b.appendChild(face(s));
    if (s.floor && !s.sample) b.appendChild(el('span', 'sp__fl', s.floor.replace(/（.*）/, ''))); // ブースの階を左上に小さく
    b.addEventListener('click', function () { open(s, b); });
    row.appendChild(b);
  });

  // フッター：小さく一列
  var fs = document.getElementById('foot-sp');
  if (fs && items.length) {
    var fr = fs.querySelector('.foot__sprow');
    items.forEach(function (s) {
      var c = el('span', 'foot__spit' + (s.sample ? ' is-sample' : ''));
      if (s.sample) c.textContent = '掲載予定';
      else if (s.logo) { var im = el('img'); im.src = s.logo; im.alt = s.name || ''; im.loading = 'lazy'; c.appendChild(im); }
      else c.textContent = s.name || '';
      fr.appendChild(c);
    });
    fs.hidden = false;
  }

  if (dlg) {
    dlg.querySelector('.spm__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { if (opener) opener.focus(); });
  }
})();

// ===== QUEST GROOMER の動画：画面に入ったら音なしで1本ずつ順番に流す =====
// マウスを乗せた（またはキーボードで選んだ）カードに切り替わる。押すと大きく音ありで見る。
(function () {
  var list = document.querySelector('.qr__list');
  if (!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll('.qr__card'));
  cards = cards.filter(function (c) { return c.parentNode.offsetParent !== null; }); // 公開スイッチで隠れている人は外す
  if (!cards.length) return;
  var vids = cards.map(function (c) { return c.querySelector('video'); });
  var cur = 0, seen = false;
  function play(i) {
    vids.forEach(function (v, k) {
      cards[k].classList.toggle('is-on', k === i && seen);
      if (k !== i || !seen) { if (!v.paused) v.pause(); }
    });
    cur = i;
    if (!seen || reduce) return;
    var v = vids[i];
    v.currentTime = 0;
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
  }
  vids.forEach(function (v, k) {
    v.addEventListener('ended', function () {
      if (k !== cur) return;
      var n = (cur + 1) % vids.length;
      play(n);
      // スマホの横並び：次に流れる動画まで横に送る
      if (list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: cards[n].parentNode.offsetLeft - list.firstElementChild.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  cards.forEach(function (c, k) {
    c.addEventListener('mouseenter', function () { if (k !== cur) play(k); });
    c.addEventListener('focus', function () { if (k !== cur) play(k); });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var now = es[0].intersectionRatio >= 0.5;
      if (now === seen) return;
      seen = now;
      play(cur);
    }, { threshold: [0, 0.5] }).observe(list);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) vids[cur].pause(); else if (seen) play(cur); });

  // 大きく音ありで見る
  var dlg = document.getElementById('rv');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var big = dlg.querySelector('.rv__v');
  var opener = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-reel]');
    if (!b) return;
    opener = b;
    vids.forEach(function (v) { v.pause(); });
    big.src = b.getAttribute('data-reel');
    var po = b.querySelector('video');
    if (po && po.getAttribute('poster')) big.poster = po.getAttribute('poster');
    dlg.showModal();
    var pr = big.play();
    if (pr && pr.catch) pr.catch(function () {});
  });
  dlg.querySelector('.rv__close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () {
    big.pause(); big.removeAttribute('src'); big.load();
    if (opener) opener.focus();
    if (seen) play(cur);
  });
})();

// 講師のプロフィールを閉じたら、中の動画も止める
(function () {
  var dlg = document.getElementById('pm');
  if (!dlg) return;
  dlg.addEventListener('close', function () { dlg.querySelectorAll('video').forEach(function (v) { v.pause(); }); });
})();

/* 主催者の紹介（小窓） */
(function () {
  var dlg = document.getElementById('hm');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var opener = null;
  document.querySelectorAll('.js-host').forEach(function (b) {
    b.addEventListener('click', function () { opener = b; dlg.showModal(); });
  });
  dlg.querySelector('.spm__close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (opener) opener.focus(); });
})();
