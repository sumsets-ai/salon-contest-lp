/* ===== 公開スイッチ（ふだん書き換えるのはここだけ） =====
   インスタで発表したら、その人を true にして「反映」する。
   false の間は、黒いシルエットと「COMING SOON」が出る。 */
window.FES_SHOW = {
  nakamura:    true, // 中村 健太 氏（特別セミナーの欄）
  q_shoda:     true, // QUEST GROOMER 正田 梓葉
  q_nakayama:  true, // QUEST GROOMER 中山 友裕
  q_matsumoto: true, // QUEST GROOMER 松本 勇真
  q_matsuki:   true, // QUEST GROOMER 松木 沙弥佳
  q_yoshikawa: true, // QUEST GROOMER 吉川 雅人
  q_hatanaka:  true, // QUEST GROOMER 畑中 良夢
  q_nakamura:  true  // QUEST GROOMER 中村 健太（クエストの欄だけ）
};

/* ここから下は触らない（隠す・出すを、画面に出る前に切り替える） */
(function () {
  var s = window.FES_SHOW, c = '';
  for (var k in s) c += s[k] ? '[data-soon~="' + k + '"]{display:none!important}' : '[data-veil~="' + k + '"]{display:none!important}';
  document.write('<style>' + c + '</style>');
})();
