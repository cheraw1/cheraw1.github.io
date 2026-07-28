/* ============================================================
   contact.js — 联系与资料领取页面逻辑（XSS安全修复）
   ============================================================ */

const ContactPage = (() => {
  'use strict';

  const ALLOWED_SOURCES = ['douyin', 'xiaohongshu', 'wechat', 'qq', 'direct'];

  function init() {
    // 联系方式直接写在联系页，避免依赖不存在的站点配置文件。
    bindCopyButton();
    renderSourceMessage();
  }

  function bindCopyButton() {
    const copyBtn = document.getElementById('copy-wechat');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', () => {
      const wechatIdEl = document.getElementById('wechat-id');
      const wechatId = wechatIdEl ? wechatIdEl.value : '';
      if (!wechatId) return;
      copyToClipboard(wechatId);
      copyBtn.textContent = '已复制 ✓';
      setTimeout(() => { copyBtn.textContent = '复制微信号'; }, 2000);
    });
  }

  function renderSourceMessage() {
    const el = document.getElementById('source-message');
    if (!el) return;

    let source = (sessionStorage.getItem('visit_source') || '').toLowerCase();
    // 白名单校验
    if (!ALLOWED_SOURCES.includes(source)) source = '';

    const topicRaw = sessionStorage.getItem('visit_topic') || '';
    const topic = topicRaw.substring(0, 50); // 长度限制
    const contentRaw = sessionStorage.getItem('visit_content') || '';
    const content = contentRaw.substring(0, 100);

    let message = '';

    if (source === 'douyin') {
      message = '视频中的完整报到资料已整理在这里，欢迎领取。';
    } else if (source === 'xiaohongshu') {
      message = content
        ? '你可以领取帖子中提到的' + escapeHtml(content) + '。'
        : '你可以领取帖子中提到的新生开学清单。';
    } else if (topic === 'major') {
      const majorName = getParam('name') || '';
      const safeName = escapeHtml(majorName.substring(0, 30)) || '你的专业';
      message = '获取' + safeName + '专业的新生资料与后续更新。';
    }

    if (message) {
      el.innerHTML = '<div class="notice notice-info">' + message + '</div>';
    }
  }

  return { init };
})();
