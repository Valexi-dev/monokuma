(function () {
  'use strict';

  /* ---------------------------------------------------------- toast */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.getAttribute('data-toast')); }
  });

  /* ---------------------------------------------------------- banner */
  var slides = [].slice.call(document.querySelectorAll('#banner .slide'));
  var dots = [].slice.call(document.querySelectorAll('#banner .slider-dots i'));
  var curSlide = 0, slideTimer = null;
  function loadSlideImage(i) {
    var image = slides[i].querySelector('img[data-src]');
    if (!image) return;
    image.src = image.dataset.src;
    image.removeAttribute('data-src');
  }
  function goSlide(i) {
    if (!slides.length) return;
    curSlide = (i + slides.length) % slides.length;
    loadSlideImage(curSlide);
    slides.forEach(function (s, k) { s.classList.toggle('active', k === curSlide); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === curSlide); });
  }
  function playSlides() {
    clearInterval(slideTimer);
    slideTimer = setInterval(function () { goSlide(curSlide + 1); }, 6500);
  }
  dots.forEach(function (d) {
    d.addEventListener('click', function () { goSlide(+d.dataset.i); playSlides(); });
  });
  if (slides.length > 1) playSlides();

  /* ---------------------------------------------------------- bulletin */
  var track = document.querySelector('.bulletin-track');
  if (track && track.children.length > 1) {
    var items = track.children, bi = 0;
    for (var k = 1; k < items.length; k++) items[k].style.display = 'none';
    setInterval(function () {
      items[bi].style.display = 'none';
      bi = (bi + 1) % items.length;
      items[bi].style.display = 'flex';
    }, 3200);
  }

  /* ---------------------------------------------------------- list state */
  var row = document.getElementById('postsRow');
  var isSearchPage = document.body.classList.contains('page-search');
  var PAGE_SIZE = 27;
  var state = { tab: '全部游戏', order: 'default', kw: '', page: 1 };

  function cards() {
    return row ? [].slice.call(row.querySelectorAll('.posts-item')) : [];
  }

  function words(kw) {
    return kw.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  function matchKeyword(card, kw) {
    var ws = words(kw);
    if (!ws.length) return true;
    var hay = (card.dataset.keyword || '').toLowerCase();
    return ws.every(function (w) { return hay.indexOf(w) > -1; });
  }

  function matchTab(card, tab) {
    if (tab === '全部游戏' || !tab) return true;
    return (',' + (card.dataset.cats || '') + ',').indexOf(',' + tab + ',') > -1;
  }

  function parseCount(v) {
    if (!v) return 0;
    var s = String(v).replace(/[^\d.Ww万亿万千百]/g, '');
    var n = parseFloat(s);
    if (isNaN(n)) return 0;
    if (/亿/.test(s)) return n * 100000000;
    if (/[Ww万]/.test(s)) return n * 10000;
    if (/千/.test(s)) return n * 1000;
    return n;
  }

  function sortCards(list) {
    if (state.order === 'default') return list;
    var arr = list.slice();
    if (state.order === 'rand') {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
    } else {
      var key = state.order === 'views' ? 'view' : state.order === 'like' ? 'like' : state.order === 'comment_count' ? 'comm' : null;
      if (key) arr.sort(function (a, b) { return parseCount(b.dataset[key]) - parseCount(a.dataset[key]); });
      else arr.sort(function (a, b) { return (b.dataset.date || '').localeCompare(a.dataset.date || ''); });
    }
    arr.forEach(function (c) { row.appendChild(c); });
    return arr;
  }

  /* ---------------------------------------------------------- pagination */
  function renderPager(pages) {
    var wrap = document.querySelector('.pagination-wrap');
    var pager = document.getElementById('pagination');
    if (!wrap || !pager) return;
    if (pages <= 1) { wrap.style.display = 'none'; return; }
    wrap.style.display = '';

    var out = [];
    var set = [];
    for (var p = 1; p <= pages; p++) {
      if (p === 1 || p === pages || Math.abs(p - state.page) <= 1) set.push(p);
    }
    var prev = 0;
    set.forEach(function (p) {
      if (prev && p - prev > 1) out.push('<span class="dots">…</span>');
      out.push(p === state.page
        ? '<span class="current">' + p + '</span>'
        : '<a href="javascript:;" data-page="' + p + '">' + p + '</a>');
      prev = p;
    });
    if (state.page < pages) {
      out.push('<a href="javascript:;" class="next" data-page="' + (state.page + 1) + '">下一页 <i class="fa fa-angle-right"></i></a>');
    }
    pager.innerHTML = out.join('');
    [].slice.call(pager.querySelectorAll('a[data-page]')).forEach(function (a) {
      a.addEventListener('click', function () {
        state.page = Math.max(1, Math.min(pages, +a.dataset.page));
        render();
        var top = row.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: top, behavior: 'smooth' });
      });
    });
  }

  /* ---------------------------------------------------------- render */
  function render() {
    var list = cards();
    var matched = [];
    list.forEach(function (c) {
      c._matched = matchTab(c, state.tab) && matchKeyword(c, state.kw);
      if (c._matched) matched.push(c);
    });

    var pages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PAGE_SIZE, end = start + PAGE_SIZE;
    for (var i = 0; i < matched.length; i++) {
      matched[i].style.display = (i >= start && i < end) ? '' : 'none';
    }
    list.forEach(function (c) { if (!c._matched) c.style.display = 'none'; });

    if (isSearchPage) {
      var kw = state.kw.trim();
      var titleEl = document.getElementById('searchTitle');
      var countEl = document.getElementById('searchCount');
      var emptyEl = document.getElementById('searchEmpty');
      if (titleEl) titleEl.textContent = kw ? '搜索：' + kw : '全部资源';
      if (countEl) countEl.textContent = kw ? '共 ' + matched.length + ' 条结果' : '共 ' + matched.length + ' 条资源';
      if (emptyEl) emptyEl.hidden = matched.length !== 0;
      document.title = (kw ? kw + ' - 搜索' : '搜索') + ' - 黑白熊资源站';
      highlight(matched, state.kw);
    } else {
      var tipEl = document.getElementById('emptyTip');
      if (!matched.length && !tipEl) {
        tipEl = document.createElement('div');
        tipEl.id = 'emptyTip';
        tipEl.style.cssText = 'width:100%;text-align:center;padding:60px 0;color:var(--muted-2-color)';
        tipEl.textContent = '该分类下暂无收录的文章';
        row.appendChild(tipEl);
      }
      if (tipEl) tipEl.style.display = matched.length ? 'none' : '';
      renderPager(pages);
    }
  }

  /* ---------------------------------------------------------- keyword highlight */
  function highlight(list, kw) {
    var ws = words(kw);
    list.forEach(function (c) {
      var a = c.querySelector('.item-heading a');
      if (!a) return;
      var nodes = [];
      (function walk(node) {
        for (var n = node.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 3) nodes.push(n);
          else if (n.nodeType === 1 && n.tagName !== 'SPAN') walk(n);
        }
      })(a);
      nodes.forEach(function (n) {
        if (!n.parentNode) return;
        var base = n._hl != null ? n._hl : n.nodeValue;
        n._hl = base;
        if (!ws.length) { n.nodeValue = base; return; }
        var lower = base.toLowerCase();
        var hits = [];
        ws.forEach(function (w) {
          var idx = lower.indexOf(w);
          while (idx > -1) { hits.push([idx, idx + w.length]); idx = lower.indexOf(w, idx + w.length); }
        });
        if (!hits.length) { n.nodeValue = base; return; }
        hits.sort(function (x, y) { return x[0] - y[0]; });
        var merged = [], last = null;
        hits.forEach(function (h) {
          if (last && h[0] <= last[1]) last[1] = Math.max(last[1], h[1]);
          else { merged.push(h); last = h; }
        });
        var frag = document.createDocumentFragment(), pos = 0;
        merged.forEach(function (h) {
          if (h[0] > pos) frag.appendChild(document.createTextNode(base.slice(pos, h[0])));
          var mark = document.createElement('mark');
          mark.textContent = base.slice(h[0], h[1]);
          frag.appendChild(mark);
          pos = h[1];
        });
        if (pos < base.length) frag.appendChild(document.createTextNode(base.slice(pos)));
        n.parentNode.replaceChild(frag, n);
      });
    });
  }

  /* ---------------------------------------------------------- filters (home) */
  if (!isSearchPage) {
    [].slice.call(document.querySelectorAll('.index-tab li')).forEach(function (li) {
      li.addEventListener('click', function () {
        document.querySelectorAll('.index-tab li').forEach(function (x) { x.classList.remove('active'); });
        li.classList.add('active');
        state.tab = li.dataset.tab;
        state.page = 1;
        render();
      });
    });

    [].slice.call(document.querySelectorAll('.option-items a')).forEach(function (a) {
      a.addEventListener('click', function () {
        document.querySelectorAll('.option-items a').forEach(function (x) { x.classList.remove('on'); });
        a.classList.add('on');
        state.order = a.dataset.order;
        state.page = 1;
        sortCards(cards());
        render();
      });
    });

    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.kw = searchInput.value;
        state.page = 1;
        render();
      });
    }
  }

  /* ---------------------------------------------------------- search page */
  if (isSearchPage) {
    var input2 = document.getElementById('searchInput2');
    var headerInput = document.getElementById('searchInput');
    state.kw = new URLSearchParams(location.search).get('q') || '';
    if (input2) input2.value = state.kw;
    if (headerInput) headerInput.value = state.kw;

    var syncUrl = function () {
      history.replaceState(null, '', state.kw.trim() ? 'search.html?q=' + encodeURIComponent(state.kw.trim()) : 'search.html');
    };
    var onType = function (v) {
      state.kw = v;
      state.page = 1;
      render();
      syncUrl();
    };
    var syncInputs = function (v) {
      if (input2 && input2.value !== v) input2.value = v;
      if (headerInput && headerInput.value !== v) headerInput.value = v;
    };
    if (input2) input2.addEventListener('input', function () { onType(input2.value); syncInputs(input2.value); });
    if (headerInput) headerInput.addEventListener('input', function () { onType(headerInput.value); syncInputs(headerInput.value); });

    [].slice.call(document.querySelectorAll('.hot-search a')).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        onType(a.dataset.q);
        syncInputs(a.dataset.q);
      });
    });

    var hotSearch = document.querySelector('.hot-search');
    if (hotSearch) {
      var refreshHot = function () { hotSearch.style.display = state.kw.trim() ? 'none' : ''; };
      if (input2) input2.addEventListener('input', refreshHot);
      refreshHot();
    }
  }

  /* ---------------------------------------------------------- search jump */
  function submitSearch(kw) {
    if (!kw || !kw.trim()) { toast('请输入要搜索的关键词'); return; }
    location.href = 'search.html?q=' + encodeURIComponent(kw.trim());
  }
  [document.getElementById('searchForm'), document.getElementById('searchForm2')].forEach(function (f) {
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input');
      submitSearch(input ? input.value : '');
    });
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.card-link') : null;
    if (a) { e.preventDefault(); toast('详情页未包含在本次复刻范围内'); }
  });

  /* ---------------------------------------------------------- theme */
  function toggleTheme() {
    var light = document.body.classList.toggle('light-theme');
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
    toast(light ? '已切换到浅色模式' : '已切换到暗色模式');
  }
  ['themeToggle', 'themeToggle2'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', toggleTheme);
  });

  /* ---------------------------------------------------------- back to top */
  var top = document.getElementById('toTop');
  if (top) {
    window.addEventListener('scroll', function () {
      top.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* ---------------------------------------------------------- mobile nav */
  var mob = document.getElementById('mobileNav');
  var openBtn = document.getElementById('mobileToggle');
  var closeBtn = document.getElementById('mobileClose');
  if (openBtn && mob) openBtn.addEventListener('click', function () { mob.classList.add('open'); });
  if (closeBtn && mob) closeBtn.addEventListener('click', function () { mob.classList.remove('open'); });
  if (mob) mob.addEventListener('click', function (e) { if (e.target === mob) mob.classList.remove('open'); });

  /* ---------------------------------------------------------- 资源数据渲染 */
  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var CAT_COLORS = ['c-blue', 'c-yellow', 'c-green', 'c-purple', 'c-red'];

  function fmtCardDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || '');
    return m ? (+m[2]) + '月' + (+m[3]) + '日' : (v || '');
  }

  function detailURL(id) {
    try { return new URL('detail.html?id=' + encodeURIComponent(id), location.href).href; }
    catch (e) { return 'detail.html?id=' + encodeURIComponent(id); }
  }

  function cardHTML(r) {
    var cats = r.categories || [];
    var tags = r.tags || [];
    var link = (r.link || '').trim();
    var detailHref = r.id ? detailURL(r.id) : '';
    var href = link || detailHref || 'javascript:;';
    var linkAttr = link ? ' target="_blank" rel="noopener"' : '';
    var aCls = link ? 'card-ext' : (detailHref ? 'card-detail' : 'card-link');
    var views = r.views == null ? '0' : r.views;
    var likes = r.likes == null ? 0 : r.likes;
    var comms = r.comments == null ? 0 : r.comments;

    var tagHtml = '';
    if (r.free !== false) tagHtml += '<a class="but meta-pay" href="javascript:;">免费资源</a>';
    cats.forEach(function (c, i) {
      tagHtml += '<a class="but ' + CAT_COLORS[i % CAT_COLORS.length] + '" href="javascript:;">' +
        '<i class="fa fa-folder-open-o"></i>' + escHtml(c) + '</a>';
    });
    tags.forEach(function (t) {
      tagHtml += '<a class="but plain" href="javascript:;"># ' + escHtml(t) + '</a>';
    });

    var b = r.badges || {};
    var badgeHtml = '';
    if (b.reviews || b.size || b.year) {
      badgeHtml = '<span class="aidoc-cover">' +
        (b.reviews ? '<span class="aidoc-cover-badge aidoc-cover-reviews">' + escHtml(b.reviews) + '</span>' : '') +
        (b.size ? '<span class="aidoc-cover-badge aidoc-cover-cloud_size">' + escHtml(b.size) + '</span>' : '') +
        (b.year ? '<span class="aidoc-cover-badge aidoc-cover-year">' + escHtml(b.year) + '</span>' : '') +
        '</span>';
    }

    var kw = [r.title || ''].concat(cats, tags, r.free !== false ? ['免费资源'] : []).join(' ').toLowerCase();

    return '<posts class="posts-item"' +
      ' data-title="' + escHtml(r.title) + '"' +
      ' data-cats="' + escHtml(cats.join(',')) + '"' +
      ' data-keyword="' + escHtml(kw) + '"' +
      ' data-view="' + escHtml(views) + '"' +
      ' data-like="' + escHtml(likes) + '"' +
      ' data-comm="' + escHtml(comms) + '"' +
      ' data-date="' + escHtml(r.date || '') + '">' +
      '<div class="item-thumbnail">' +
        '<a href="' + escHtml(href) + '" class="' + aCls + '"' + linkAttr + '>' +
          '<img src="' + escHtml(r.cover || '') + '" alt="' + escHtml(r.title) + '" loading="lazy">' +
        '</a>' +
        (r.pinned ? '<badge class="img-badge pinned">置顶</badge>' : '') +
        (r.play ? '<span class="play"><i class="fa fa-play-circle"></i></span>' : '') +
      '</div>' +
      '<div class="item-body">' +
        '<h2 class="item-heading"><a href="' + escHtml(href) + '" class="' + aCls + '"' + linkAttr + '>' +
          escHtml(r.title) + badgeHtml + '</a></h2>' +
        '<div class="item-tags">' + tagHtml + '</div>' +
        '<div class="item-meta">' +
          '<span class="meta-author"><a href="javascript:;"><img class="avatar" src="' + escHtml(r.avatar || '') + '" alt=""></a>' +
            '<span>' + escHtml(fmtCardDate(r.date)) + '</span></span>' +
          '<span class="meta-right">' +
            '<span class="meta-comm"><a href="javascript:;"><i class="fa fa-comment-o"></i>' + escHtml(comms) + '</a></span>' +
            '<span><i class="fa fa-eye"></i>' + escHtml(views) + '</span>' +
            '<span><i class="fa fa-thumbs-o-up"></i>' + escHtml(likes) + '</span>' +
          '</span>' +
        '</div>' +
      '</div></posts>';
  }

  function renderCards(list) {
    if (!row) return;
    row.innerHTML = list.map(cardHTML).join('');
  }

  function loadResources() {
    return fetch('assets/data/resources.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (d) {
        var list = (d && d.resources) || [];
        if (!Array.isArray(list)) throw new Error('resources 不是数组');
        return list;
      });
  }

  /* ---------------------------------------------------------- stats (computed at runtime) */
  function statsInit() {
    var statsBox = document.getElementById('statsBox');
    if (!statsBox) return;
    var pad2 = function (n) { return n < 10 ? '0' + n : '' + n; };
    var now = new Date();
    var todayStr = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
    var list = cards();
    var catMap = {}, tagMap = {};
    list.forEach(function (c) {
      (c.dataset.cats || '').split(',').forEach(function (x) { if (x) catMap[x] = 1; });
      [].slice.call(c.querySelectorAll('.item-tags .plain')).forEach(function (a) {
        var t = (a.textContent || '').trim();
        if (t.charAt(0) === '#') tagMap[t.slice(1).trim()] = 1;
      });
    });
    var todayUpdates = list.filter(function (c) { return (c.dataset.date || '').slice(0, 10) === todayStr; }).length;
    var startStr = statsBox.getAttribute('data-start');
    var days = 1;
    if (startStr) {
      var sp = startStr.split('-');
      var st = new Date(+sp[0], +sp[1] - 1, +sp[2]);
      days = Math.max(1, Math.floor((now - st) / 86400000) + 1);
    }
    var setTxt = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('statGames', list.length);
    setTxt('statToday', todayUpdates);
    setTxt('statDays', days);
    setTxt('statCats', Object.keys(catMap).length);
    setTxt('statTags', Object.keys(tagMap).length);
    setTxt('statDate', now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日');
    setTxt('statWeek', '星期' + '日一二三四五六'.charAt(now.getDay()));
  }

  /* ---------------------------------------------------------- boot */
  loadResources().then(function (list) {
    renderCards(list);
    render();
    statsInit();
  }).catch(function (err) {
    if (row) {
      row.innerHTML = '<div class="data-error">' +
        '<div class="ico"><i class="fa fa-exclamation-triangle"></i></div>' +
        '<p><strong>资源数据加载失败</strong></p>' +
        '<p>本地直接双击打开时，浏览器会拦截读取 assets/data/resources.json。<br>' +
        '请在站点目录执行 <code>python -m http.server 8000</code>，再访问 <code>http://localhost:8000/</code>。</p>' +
        '<p>部署到 GitHub Pages 后会自动正常加载。</p></div>';
    }
    if (window.console) console.warn('resources.json 加载失败：', err);
  });
})();