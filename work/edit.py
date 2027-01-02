from pathlib import Path
p=Path('index.html')
s=p.read_text('utf8')
a=s.index('/* Menu chính')
b=s.index('@media(max-width:860px){.stage-grid',a)
s=s[:a]+s[b:]
s=s.replace('  #intro{padding:16px 14px max(20px,4vh)}','')
s=s[:s.index('@media(prefers-reduced-motion:reduce){.menu-sparks')]+s[s.index('@media(prefers-reduced-transparency:reduce){.hub-banner-btn'):]
s=s.replace('</style><main','</style><link rel="stylesheet" href="menu.css?v=20261213a"><main')
if 'menu.css' not in s:s=s.replace('</style>','</style><link rel="stylesheet" href="menu.css?v=20261213a">',1)
s=s.replace('input.js?v=20261213i','input.js?v=20261213j')
a=s.index('<div class="menu-bg-modes"')
b=s.index('<div class="menu-sparks"',a)
c=s.index('<p class="sk-top-note"',b)
d=s.index('<div id="cover"',c)
s=s[:a]+'\n'+s[b:c]+'''
  <section class="menu-card">
    <h2 id="intro-title"><img src="assets/pixel/menu/title.svg" alt="Hầm Đom Đóm"></h2>
    <button id="play">
      <svg viewBox="0 0 10 12" aria-hidden="true"><path fill="currentColor" d="M0 0h2v1h2v2h2v1h2v1h2v2H8v1H6v1H4v2H2v1H0Z"/></svg>
      Nhấn để bắt đầu
    </button>
    <div id="modes" hidden>
      <h2 id="mode-title">Chọn chế độ</h2>
      <button id="offline">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#ffdf87" d="M9 1h6v2h2v4h3v2h-1v10h1v2h-3v2H7v-2H4v-2h1V9H4V7h3V3h2zm0 3v3h6V4Z" fill-rule="evenodd"/>
          <path fill="#914428" d="M6 9h12v10H6z"/><path fill="#ff9c29" d="M8 10h8v8H8z"/><path fill="#fffbc2" d="M11 11h2v2h1v4h-4v-4h1z"/>
        </svg>
        <span>Chơi đơn<small>Offline · Vào Lâu Đài</small></span>
        <svg class="mark" viewBox="0 0 12 16" aria-hidden="true"><path fill="currentColor" d="M1 0h3v2h2v2h2v2h2v4H8v2H6v2H4v2H1v-3h2v-2h2V9h2V7H5V5H3V3H1Z"/></svg>
      </button>
      <button id="online">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h6v2h2v6h-2v2H5v-2H3V5h2zm-2 12h10v2h2v5H1v-5h2z"/><path opacity=".65" d="M15 5h5v2h2v5h-2v2h-5zm1 11h5v2h2v4h-6v-5h-1z"/></svg>
        <span>Chơi cùng bạn<small>Online · Sắp ra mắt</small></span>
        <svg class="mark" viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M4 0h6v2h2v4h2v10H0V6h2V2h2zm0 2v4h6V2zm2 7v4h2V9z"/></svg>
      </button>
      <button id="back">← Quay lại</button>
      <p id="online-note" role="status"></p>
    </div>
  </section>
  <div class="menu-foot"><span>Tiến trình được lưu trên trình duyệt này</span>
    <span class="menu-keys"><kbd>Enter</kbd> Chọn <kbd>Esc</kbd> Quay lại <kbd>F</kbd> Toàn màn hình</span>
  </div>
</div>
'''+s[d:]
p.write_bytes(s.encode())
p=Path('js/input.js')
s=p.read_text('utf8')
a=s.index('  el("intro-title")')
s=s[:a]+'''  el("intro-title").hidden=modes;
  el("intro").setAttribute("aria-labelledby",modes?"mode-title":"intro-title");
'''+s[s.index('  el("play").hidden',a):]
s=s.replace('Chế độ Online (Co-op) sắp ra mắt — đang phát triển!','Chế độ chơi cùng bạn đang được phát triển.')
s=s.replace('const buttons=el("modes").hidden?[el("play")]:["offline","online","back"].map(el).filter(Boolean);','const buttons=(el("modes").hidden?[el("play")]:["offline","online","back"].map(el)).concat(el("full"));')
p.write_bytes(s.encode())
