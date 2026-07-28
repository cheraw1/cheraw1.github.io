/* ============================================================
   main.js — 主脚本：导航、公共组件、来源追踪
   ============================================================ */

(function () {
  'use strict';

  const SITE_NAME = '移通新生指南';
  const SITE_OWNER = '子璇学长等学生团队';
  const NON_OFFICIAL_NOTICE = '本站及相关交流渠道由子璇学长等学生团队自发整理，非重庆移通学院官方平台；报到、缴费等具体安排请以学校官方通知为准。';
  const COPYRIGHT_NOTICE = '本站原创的文字、清单、页面编排及原创图片，著作权归子璇学长等学生团队所有。未经书面许可，不得复制、转载、镜像、改编、商用或用于引流。学校、政府及其他权利人的公开内容、标识及图片等权利归原权利人所有，本站仅作必要整理、摘要与来源链接。';

  /* === DOM Ready === */
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  /* === Mobile Navigation === */
  function initMobileNav() {
    const toggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.nav-overlay');

    if (!toggle || !mobileNav) return;

    // 确保初始 aria-expanded
    toggle.setAttribute('aria-expanded', 'false');

    function open() {
      toggle.classList.add('active');
      mobileNav.classList.add('active');
      if (overlay) overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      toggle.setAttribute('aria-expanded', 'true');
    }

    function close() {
      toggle.classList.remove('active');
      mobileNav.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.style.overflow = '';
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', () => {
      mobileNav.classList.contains('active') ? close() : open();
    });

    if (overlay) overlay.addEventListener('click', close);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
        close();
        toggle.focus();
      }
    });

    // 手机端底部菜单支持向下拖拽关闭：先与手指 1:1 跟随，松手后再根据距离和速度决定归位或关闭。
    // 这样不会把一个正在移动的面板“锁死”到固定动画里。
    let dragState = null;
    const sheetAnimationMs = 260;

    function finishSheetAnimation() {
      mobileNav.classList.remove('is-dragging');
      mobileNav.style.removeProperty('transform');
      mobileNav.style.removeProperty('transition');
    }

    mobileNav.addEventListener('pointerdown', (e) => {
      if (!mobileNav.classList.contains('active') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragState = {
        pointerId: e.pointerId,
        startY: e.clientY,
        currentY: e.clientY,
        lastY: e.clientY,
        lastTime: performance.now(),
        velocity: 0,
        moved: false
      };
      mobileNav.setPointerCapture(e.pointerId);
      mobileNav.classList.add('is-dragging');
    });

    mobileNav.addEventListener('pointermove', (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const delta = e.clientY - dragState.startY;
      const now = performance.now();
      const elapsed = Math.max(now - dragState.lastTime, 1);
      dragState.velocity = (e.clientY - dragState.lastY) / elapsed;
      dragState.lastY = e.clientY;
      dragState.lastTime = now;
      dragState.currentY = e.clientY;

      if (Math.abs(delta) > 7) dragState.moved = true;
      if (!dragState.moved) return;

      // 向上时轻微阻尼，向下时让面板紧贴手指。
      const offset = delta < 0 ? delta * 0.18 : delta;
      mobileNav.style.transform = `translateY(${offset}px)`;
      e.preventDefault();
    });

    function endSheetDrag(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const state = dragState;
      dragState = null;
      if (mobileNav.hasPointerCapture(e.pointerId)) mobileNav.releasePointerCapture(e.pointerId);

      if (!state.moved) {
        mobileNav.classList.remove('is-dragging');
        return;
      }

      const distance = Math.max(0, state.currentY - state.startY);
      const closeThreshold = Math.min(130, window.innerHeight * 0.16);
      const shouldClose = distance > closeThreshold || state.velocity > 0.62;
      mobileNav.classList.remove('is-dragging');
      mobileNav.style.transition = `transform ${shouldClose ? 220 : 280}ms cubic-bezier(0.22, 0.86, 0.29, 1)`;

      if (shouldClose) {
        mobileNav.style.transform = 'translateY(108%)';
        close();
      } else {
        mobileNav.style.transform = 'translateY(0)';
      }
      window.setTimeout(finishSheetAnimation, shouldClose ? 230 : 290);
    }

    mobileNav.addEventListener('pointerup', endSheetDrag);
    mobileNav.addEventListener('pointercancel', endSheetDrag);
  }

  /* === Active Nav Highlight === */
  function highlightActiveNav() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';

    document.querySelectorAll('.nav-list a, .mobile-nav-list a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === page || (page === 'index.html' && (href === './' || href === 'index.html' || href === '../index.html'))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /* === Footer Injection (使用统一路径解析) === */
  async function injectFooter() {
    const footerEl = document.querySelector('[data-footer]');
    if (!footerEl) return;

    const R = DataLoader.resolve.bind(DataLoader);

    footerEl.innerHTML = `
      <footer class="site-footer" role="contentinfo">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <div class="footer-brand-name">${escapeHtml(SITE_NAME)}</div>
              <p class="footer-owner">由${escapeHtml(SITE_OWNER)}整理</p>
              <p class="footer-disclaimer">${escapeHtml(NON_OFFICIAL_NOTICE)}</p>
              <p class="footer-copyright">${escapeHtml(COPYRIGHT_NOTICE)}</p>
              <a class="footer-copyright-link" href="${R('about.html')}#copyright">查看完整版权与使用规则</a>
            </div>
            <div>
              <div class="footer-links-title">快速导航</div>
              <ul class="footer-links">
                <li><a href="${R('index.html')}">首页</a></li>
                <li><a href="${R('registration.html')}">开学报到</a></li>
                <li><a href="${R('life.html')}">宿舍生活</a></li>
                <li><a href="${R('study.html')}">学习指南</a></li>
                <li><a href="${R('military.html')}">军训指南</a></li>
                <li><a href="${R('faq.html')}">新生问答</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-links-title">更多</div>
              <ul class="footer-links">
                <li><a href="${R('checklist.html')}">开学物品清单</a></li>
                <li><a href="${R('campus.html')}">专业与校区</a></li>
                <li><a href="${R('search.html')}">全站搜索</a></li>
                <li><a href="${R('contact.html')}">联系与答疑</a></li>
                <li><a href="${R('about.html')}">关于本站</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${escapeHtml(SITE_OWNER)} · 保留相关权利</span>
            <span><a href="${R('about.html')}#correction" style="color:inherit">信息纠错</a></span>
          </div>
        </div>
      </footer>
    `;
  }

  /* === Source Tracking (with validation) === */
  const ALLOWED_SOURCES = ['douyin', 'xiaohongshu', 'wechat', 'qq', 'direct'];

  function trackSource() {
    const params = new URLSearchParams(window.location.search);
    let source = (params.get('from') || params.get('source') || '').toLowerCase();
    const campaign = (params.get('campaign') || '').substring(0, 50);
    const content = (params.get('content') || '').substring(0, 100);
    const topic = (params.get('topic') || '').substring(0, 50);

    // 只允许预定义的 source 值
    if (source && !ALLOWED_SOURCES.includes(source)) {
      source = '';
    }

    if (source) sessionStorage.setItem('visit_source', source);
    if (campaign) sessionStorage.setItem('visit_campaign', campaign);
    if (content) sessionStorage.setItem('visit_content', content);
    if (topic) sessionStorage.setItem('visit_topic', topic);

    return {
      source: source || sessionStorage.getItem('visit_source') || '',
      campaign: campaign || sessionStorage.getItem('visit_campaign') || '',
      content: content || sessionStorage.getItem('visit_content') || '',
      topic: topic || sessionStorage.getItem('visit_topic') || ''
    };
  }

  /* === Mobile Bottom Bar === */
  async function initBottomBar() {
    const bar = document.querySelector('.mobile-bottom-bar');
    if (!bar) return;

    if (sessionStorage.getItem('bottom_bar_closed') === 'true') {
      bar.style.display = 'none';
      document.body.classList.remove('has-bottom-bar');
      return;
    }

    document.body.classList.add('has-bottom-bar');

    const closeBtn = bar.querySelector('.btn-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        bar.style.display = 'none';
        document.body.classList.remove('has-bottom-bar');
        sessionStorage.setItem('bottom_bar_closed', 'true');
      });
    }
  }

  /* === Desktop Side Button === */
  function initDesktopSideBtn() {
    const btn = document.querySelector('.desktop-side-btn');
    if (!btn) return;

    if (window.innerWidth >= 768) btn.style.display = 'flex';

    window.addEventListener('resize', () => {
      btn.style.display = window.innerWidth >= 768 ? 'flex' : 'none';
    });
  }

  /* === Toast Notification === */
  window.showToast = function (message, duration = 2000) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
  };

  /* === Copy to Clipboard === */
  window.copyToClipboard = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      window.showToast('已复制到剪贴板！请在微信中搜索或扫码添加。');
      return true;
    } catch (err) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      window.showToast('已复制到剪贴板！请在微信中搜索或扫码添加。');
      return true;
    }
  };

  /* === Get URL Parameter === */
  window.getParam = function (name) {
    return new URLSearchParams(window.location.search).get(name);
  };

  /* === Escape HTML (XSS防护) === */
  window.escapeHtml = function (str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  /* === Highlight Search Terms === */
  window.highlightText = function (text, query) {
    if (!query || !text) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  };

  /* === Format Date === */
  window.formatDate = function (dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  /* === Status Badge HTML (统一信息状态体系) === */
  window.statusBadge = function (status) {
    const map = {
      '2026官方信息': 'badge-official-2026',
      '往年官方参考': 'badge-past-official',
      '实地核实': 'badge-field-verified',
      '子璇学长等经验': 'badge-student',
      '通用建议': 'badge-general-advice',
      '待官方发布': 'badge-pending-official',
      '待实地核实': 'badge-pending-field',
      '已失效': 'badge-expired',
      // Legacy compat
      '官方通知': 'badge-official-2026',
      '已核实': 'badge-official-2026',
      '等待更新': 'badge-pending-official',
      '仅供参考': 'badge-past-official'
    };
    var cls = map[status] || 'badge-pending-field';
    return '<span class="badge ' + cls + '">' + escapeHtml(status) + '</span>';
  };

  /* === Source link helper === */
  window.sourceLink = function (sourceTitle, sourceUrl, label) {
    if (!sourceTitle) return '';
    if (sourceUrl) {
      var displayLabel = label || '查看官方来源';
      return '<a href="' + escapeHtml(sourceUrl) + '" target="_blank" rel="noopener noreferrer" class="source-link-btn">📎 ' + escapeHtml(displayLabel) + '</a>';
    }
    return '<span class="text-small text-muted">📎 ' + escapeHtml(sourceTitle) + '</span>';
  };

  /* === Unified meta display === */
  window.renderMeta = function (item) {
    var parts = [];
    if (item.status) parts.push(statusBadge(item.status));
    if (item.applicableYear) parts.push('<span class="text-xs text-muted">📅 ' + escapeHtml(item.applicableYear) + '</span>');
    if (item.verifiedAt) parts.push('<span class="text-xs text-muted">核查于 ' + escapeHtml(item.verifiedAt) + '</span>');

    // Support multiple sources via `sources` array
    if (item.sources && Array.isArray(item.sources) && item.sources.length > 0) {
      item.sources.forEach(function (src) {
        if (src.url) {
          var label = '查看' + src.title;
          parts.push(sourceLink(src.title, src.url, label));
        } else if (src.title) {
          parts.push('<span class="text-small text-muted">📎 ' + escapeHtml(src.title) + '</span>');
        }
      });
    } else if (item.sourceTitle) {
      // Legacy single source
      parts.push(sourceLink(item.sourceTitle, item.sourceUrl, '查看官方来源'));
    }
    return parts.join(' ');
  };

  /* === Image Lightbox === */
  window.openImage = function (src) {
    var existing = document.querySelector('.img-lightbox');
    if (existing) existing.remove();
    var overlay = document.createElement('div');
    overlay.className = 'img-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '查看大图');
    overlay.innerHTML = '<div class="img-lightbox-bg"></div><img src="' + src + '" alt="放大查看"><button class="img-lightbox-close" aria-label="关闭">&times;</button>';
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    function close() { overlay.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    overlay.querySelector('.img-lightbox-bg').addEventListener('click', close);
    overlay.querySelector('.img-lightbox-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.img-lightbox-close').focus();
  };

  /* === Init === */
  ready(() => {
    initMobileNav();
    highlightActiveNav();
    injectFooter();
    trackSource();
    initBottomBar();
    initDesktopSideBtn();
  });

})();
