/* ===== 完成イメージ用（中村さん発表後）。本番は reveal.js を使う =====
   公開スイッチ（ふだん書き換えるのはここだけ） =====
   インスタで発表したら、その人を true にして「反映」する。
   false の間は、黒いシルエットと「COMING SOON」が出る。 */
window.FES_SHOW = {
  nakamura:    true,  // 中村 健太 氏（特別セミナー講師）
  q_shoda:     false, // QUEST GROOMER 正田 梓葉
  q_nakayama:  false, // QUEST GROOMER 中山 友裕
  q_matsumoto: false, // QUEST GROOMER 松本 勇真
  q_matsuki:   false  // QUEST GROOMER 松木 沙弥佳
};

/* ここから下は触らない（隠す・出すを、画面に出る前に切り替える） */
(function () {
  var s = window.FES_SHOW, c = '';
  for (var k in s) c += s[k] ? '[data-soon~="' + k + '"]{display:none!important}' : '[data-veil~="' + k + '"]{display:none!important}';
  document.write('<style>' + c + '</style>');
})();
