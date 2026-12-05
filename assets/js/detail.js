(function () {
  'use strict';

  /* ---------------------------------------------------------------- utils */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
    if (!m) return esc(v || '');
    return (+m[2]) + '月' + (+m[3]) + '日';
  }

  /* ---------------------------------------------------------------- theme / top */
  function toggleTheme() {
    var light = document.body.classList.toggle('light-theme');
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
    toast(light ? '已切换到浅色模式' : '已切换到暗色模式');
  }
  ['themeToggle', 'themeToggle2'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', toggleTheme);
  });
  var top = document.getElementById('toTop');
  if (top) {
    window.addEventListener('scroll', function () {
      top.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

/* ---------------------------------------------------------------- 下载按钮 */
  // 顺序与原站一致：正版购买（有外链时才出现）→ 迅雷 → 夸克 → UC → 百度
var DL = [
    { key: 'xunlei', name: '迅雷云盘', cls: 'xunlei', icon: 'assets/img/pan-xunlei.svg' },
    { key: 'quark', name: '夸克网盘', cls: 'quark', icon: 'assets/img/pan-quark.svg' },
    { key: 'uc', name: 'UC网盘', cls: 'uc', icon: 'assets/img/pan-uc.svg' },
    { key: 'baidu', name: '百度网盘', cls: 'baidu', icon: 'assets/img/pan-baidu.svg' }
  ];

  function downloadHTML(dl, link, code) {
    dl = dl || {};
    var cells = '';
    if (link) {
      cells += '<div class="dl-cell"><a class="dl-btn buy" href="' + esc(link) + '" target="_blank" rel="noopener">' +
        '<i class="fa fa-download"></i>正版购买</a></div>';
    }
    cells += DL.map(function (d) {
      var url = (dl[d.key] || '').trim();
      return '<div class="dl-cell"><a class="dl-btn ' + d.cls + (url ? '' : ' is-pending') + '" data-key="' + d.key + '"' +
        (url ? ' href="' + esc(url) + '" target="_blank" rel="noopener"' : ' href="javascript:;" title="链接待补充"') + '>' +
        '<img class="pan-ico" src="' + d.icon + '" alt="' + d.name + '" width="14" height="14">' + d.name +
        '</a>' + (d.key === 'baidu' && code ? '<span class="dl-badg">提取码：' + esc(code) + '</span>' : '') +
        '</div>';
    }).join('');
    return '<div class="download-box">' +
      '<div class="dl-label"><i class="fa fa-download"></i>资源下载</div>' +
      '<div class="dl-flex">' + cells + '</div>' +
      '</div>' +
      '<div class="dl-note">' +
        '<p>· 资源为压缩包，请用 WinRAR / 7-Zip 解压；解压密码见群公告。</p>' +
        '<p>· 网盘链接失效或需要补链，站长可在 <code>assets/data/resources.json</code> 的 <code>downloads</code> 字段里补充（夸克 quark / 迅雷 xunlei / UC uc / 百度 baidu）。</p>' +
      '</div>';
  }

  function bindDownloads() {
    [].slice.call(document.querySelectorAll('.dl-btn.is-pending')).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        toast('该网盘的下载链接还没填，可在 resources.json 的 downloads 里补充');
      });
    });
  }

  /* ---------------------------------------------------------------- 渲染 */
  function secTitle(text) {
    return '<h2 class="sec-hd">' + text + '</h2>';
  }

  function introHTML(r) {
    var intro = (r.intro || '').trim();
    if (!intro) {
      return '<div class="empty-tip"><i class="fa fa-pencil"></i> 还没有填写游戏介绍，在 resources.json 的 <code>intro</code> 字段里补充即可（支持多段落，用 \\n 分段）。</div>';
    }
    return '<div class="detail-intro">' + intro.split(/\n+/).map(function (p) {
      return '<p>' + esc(p) + '</p>';
    }).join('') + '</div>';
  }

  function shotsHTML(r) {
    var shots = (r.screenshots || []).filter(Boolean);
    if (!shots.length) {
      return '<div class="empty-tip"><i class="fa fa-image"></i> 还没有游戏截图，在 resources.json 的 <code>screenshots</code> 数组里填图片路径即可。</div>';
    }
    return '<div class="shot-grid">' + shots.map(function (src, i) {
      return '<img src="' + esc(src) + '" alt="游戏截图 ' + (i + 1) + '" data-i="' + i + '" loading="lazy">';
    }).join('') + '</div>';
  }

  function infoHTML(r) {
    var info = r.info || {};
    var cells = [];
    if (info.platform) cells.push(['platform', '平台', info.platform]);
if (info.version) cells.push(['version', '版本', info.version]);
    if (info.release) cells.push(['release', '发售', info.release]);
    if (info.size) cells.push(['size', '大小', info.size]);
    if (info.language) cells.push(['language', '语言', info.language]);
    if (!cells.length) return '';
    return secTitle('资源信息') + '<div class="detail-info">' + cells.map(function (c) {
      return '<div class="cell"><div class="k">' + c[1] + '</div><div class="v">' + esc(c[2]) + '</div></div>';
    }).join('') + '</div>';
  }

  function tagsHTML(r) {
    var cats = r.categories || [];
    var tags = r.tags || [];
    var colors = ['c-blue', 'c-yellow', 'c-green', 'c-purple', 'c-red'];
    var html = '';
    if (r.free !== false) html += '<a class="but meta-pay" href="index.html">免费资源</a>';
    cats.forEach(function (c, i) {
      html += '<a class="but ' + colors[i % colors.length] + '" href="search.html?q=' + encodeURIComponent(c) + '">' +
        '<i class="fa fa-folder-open-o"></i>' + esc(c) + '</a>';
    });
    tags.forEach(function (t) {
      html += '<a class="but plain" href="search.html?q=' + encodeURIComponent(t) + '"># ' + esc(t) + '</a>';
    });
    return html ? '<div class="detail-tags">' + html + '</div>' : '';
  }

  function render(list, idx) {
    var r = list[idx];
    var cat = (r.categories || [])[0] || '全部游戏';
    document.title = r.title + ' - 黑白熊资源站';
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', (r.intro || r.title || '').slice(0, 120));

    document.getElementById('crumbCat').textContent = cat;
    document.getElementById('crumbTitle').textContent = r.title;

    var av = r.avatar || 'assets/img/placeholder.svg';
    var article =
      '<h1 class="detail-title">' + esc(r.title) + '</h1>' +
      '<div class="detail-meta">' +
        '<span class="who"><img class="avatar" src="' + esc(av) + '" alt="">黑白熊资源站</span>' +
        '<span><i class="fa fa-clock-o"></i> ' + fmtDate(r.date) + '</span>' +
        '<span><i class="fa fa-eye"></i> ' + esc(r.views || 0) + '</span>' +
        '<span><i class="fa fa-comment-o"></i> ' + esc(r.comments || 0) + '</span>' +
        '<span><i class="fa fa-thumbs-o-up"></i> ' + esc(r.likes || 0) + '</span>' +
      '</div>' +
      tagsHTML(r) +
      '<div class="detail-hero"><img src="' + esc(r.cover) + '" alt="' + esc(r.title) + '"></div>' +
      downloadHTML(r.downloads, r.link, r.code) +
      secTitle('游戏介绍') + introHTML(r) +
      secTitle('游戏截图') + shotsHTML(r) +
      infoHTML(r);

    var card = document.getElementById('detailCard');
    card.innerHTML = article;
    card.classList.remove('is-loading');
    bindDownloads();
    bindLightbox(r.screenshots || []);
    renderNav(list, idx);
  }

  function detailURL(id) {
    try { return new URL('detail.html?id=' + encodeURIComponent(id), location.href).href; }
    catch (e) { return 'detail.html?id=' + encodeURIComponent(id); }
  }

  function renderNav(list, idx) {
    var prev = list[idx - 1];
    var next = list[idx + 1];
    var box = document.getElementById('detailNav');
    if (!box) return;
    box.innerHTML =
      (prev ? '<a href="' + detailURL(prev.id) + '">上一篇<b>' + esc(prev.title) + '</b></a>' : '<a class="disabled">上一篇<b>已经是第一篇了</b></a>') +
      (next ? '<a href="' + detailURL(next.id) + '">下一篇<b>' + esc(next.title) + '</b></a>' : '<a class="disabled">下一篇<b>已经是最后一篇了</b></a>');
  }

  /* ---------------------------------------------------------------- 灯箱 */
  function bindLightbox(shots) {
    var imgs = [].slice.call(document.querySelectorAll('.shot-grid img'));
    if (!imgs.length) return;
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<button class="close" aria-label="关闭"><i class="fa fa-times"></i></button><img alt="预览">';
    var cur = 0;
    function show(i) {
      cur = (i + shots.length) % shots.length;
      box.querySelector('img').src = shots[cur];
    }
    imgs.forEach(function (img, i) {
      img.addEventListener('click', function () {
        show(i);
        document.body.appendChild(box);
        box.classList.add('open');
      });
    });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.close')) box.classList.remove('open');
    });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') box.classList.remove('open');
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
  }

  /* ---------------------------------------------------------------- 启动 */
  var params = new URLSearchParams(location.search);
  var id = params.get('id');

  fetch('assets/data/resources.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (d) {
      var list = (d && d.resources) || [];
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === String(id)) { idx = i; break; }
      }
      if (idx < 0 && !id && list.length) idx = 0;
      var card = document.getElementById('detailCard');
      if (idx < 0) {
        card.classList.remove('is-loading');
        card.innerHTML = '<div class="empty-tip"><i class="fa fa-exclamation-triangle"></i>' +
          '没有找到这条资源（id=' + esc(id || '空') + '）。<a href="index.html" style="color:var(--theme-color)">返回首页</a></div>';
        return;
      }
      render(list, idx);
    })
    .catch(function (err) {
      var card = document.getElementById('detailCard');
      card.classList.remove('is-loading');
      card.innerHTML = '<div class="empty-tip"><i class="fa fa-exclamation-triangle"></i>' +
        '资源数据加载失败。本地请用 <code>python -m http.server 8000</code> 预览；部署到 GitHub Pages 后自动正常。</div>';
      if (window.console) console.warn('resources.json 加载失败：', err);
    });
})();