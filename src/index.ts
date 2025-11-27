import $ from 'jquery';
import { bitable, IAttachmentField } from '@lark-base-open/js-sdk';
import { marked } from 'marked';
import hljs from 'highlight.js';
import lightThemeHref from 'highlight.js/styles/github.css?url';
import darkThemeHref from 'highlight.js/styles/github-dark.css?url';
import './index.scss';
// import './locales/i18n'; // 开启国际化，详情请看README.md


$(async function() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.id = 'hljs-theme';
  document.head.appendChild(link);
  const setThemeByMode = (mode?: string) => {
    const isDark = mode ? String(mode).toUpperCase() === 'DARK' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
    link.href = isDark ? darkThemeHref : lightThemeHref;
  };
  try {
    const theme = await (bitable as any).bridge?.getTheme?.();
    setThemeByMode(theme);
    (bitable as any).bridge?.onThemeChange?.((next: string) => setThemeByMode(next));
  } catch {
    setThemeByMode();
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setThemeByMode());
  marked.setOptions({});
  $('#mainTabs .nav-link').on('click', function() {
    $('#mainTabs .nav-link').removeClass('active');
    $(this).addClass('active');
    const tab = $(this).data('tab');
    if (tab === 'features') {
      $('#tab-features').removeClass('d-none');
      $('#tab-guide').addClass('d-none');
    } else {
      $('#tab-guide').removeClass('d-none');
      $('#tab-features').addClass('d-none');
    }
  });
  const [tableList, selection] = await Promise.all([bitable.base.getTableMetaList(), bitable.base.getSelection()]);
  const optionsHtml = tableList.map(table => {
    return `<option value="${table.id}">${table.name}</option>`;
  }).join('');
  $('#tableSelect').append(optionsHtml).val(selection.tableId!);
  const renderFields = async (tableId: string) => {
    const table = await bitable.base.getTableById(tableId);
    const metas = await ((table as any).getFieldMetaList?.() as Promise<any[]>) || [];
    const options = metas.map((m: any) => `<option value="${m.name}">${m.name}</option>`).join('');
    $('#fieldSelect').html(options);
    const first = $('#fieldSelect option').first().val();
    if (first) $('#fieldSelect').val(first as string);
  };
  if (selection.tableId) {
    await renderFields(selection.tableId);
  }
  $('#tableSelect').on('change', async function() {
    const tableId = $('#tableSelect').val() as string;
    if (tableId) {
      await renderFields(tableId);
    }
  });
  $('#queryFieldInfo').on('click', async function() {
    const tableId = $('#tableSelect').val() as string;
    const selectedName = $('#fieldSelect').val() as string;
    if (!tableId || !selectedName) {
      $('#fieldMetaOutput').text('请先选择表与字段');
      return;
    }
    const table = await bitable.base.getTableById(tableId);
    const btn = $('#queryFieldInfo');
    const spinner = $('#queryFieldInfo .spinner-border');
    spinner.removeClass('d-none');
    btn.prop('disabled', true);
    try {
      let field: any;
      try {
        field = await table.getField<IAttachmentField>(selectedName);
      } catch (e) {
        field = await (table as any).getField(selectedName);
      }
      const fieldId = (field as any).id ?? (field as any).getId?.();
      const fieldMeta = await table.getFieldMetaById(fieldId);
      const markdown = `\`\`\`json\n${JSON.stringify(fieldMeta, null, 2)}\n\`\`\``;
      const html = marked.parse(markdown);
      $('#fieldMetaOutput').html(html);
      const codeEl = $('#fieldMetaOutput pre code')[0] as HTMLElement | undefined;
      if (codeEl) {
        codeEl.classList.add('language-json');
        hljs.highlightElement(codeEl);
      }
    } catch (err: any) {
      const msg = typeof err?.message === 'string' ? err.message : '查询失败';
      $('#noticeContainer').html(`<div class="alert alert-warning" role="alert">${msg}</div>`);
    } finally {
      spinner.addClass('d-none');
      btn.prop('disabled', false);
    }
  });
  
  $('#copyText').on('click', async function() {
    const textContent = $('#fieldMetaOutput').text();
    if (!textContent || textContent.trim() === '') {
      $('#noticeContainer').html(`<div class="alert alert-warning" role="alert">没有可复制的内容</div>`);
      return;
    }
    
    try {
      const textArea = document.createElement('textarea');
      textArea.value = textContent;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      textArea.setSelectionRange(0, textContent.length);
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        $('#noticeContainer').html(`<div class="alert alert-success" role="alert">内容已复制到剪贴板</div>`);
      } else {
        $('#noticeContainer').html(`<div class="alert alert-danger" role="alert">复制失败，请手动选择复制</div>`);
      }
    } catch (err: any) {
      const errorMsg = typeof err?.message === 'string' ? err.message : '未知错误';
      $('#noticeContainer').html(`<div class="alert alert-danger" role="alert">复制失败：${errorMsg}</div>`);
    }
    
    setTimeout(() => {
      $('#noticeContainer').empty();
    }, 3000);
  });
});
