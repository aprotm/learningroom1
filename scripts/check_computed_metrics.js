const { spawn } = require('child_process');
const fs = require('fs');
const katex = require('katex');

async function checkComputed() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9252',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-computed-check',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9252/json');
  const tabs = await listRes.json();
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise(res => {
      const mid = id++;
      const h = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === mid) {
          ws.removeEventListener('message', h);
          res(d.result);
        }
      };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');

  // Navigate to localhost:3000 to load all app stylesheets including globals.css
  await send('Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 3000));

  // Render the exact HTML inside the page context and measure
  const html2exp = katex.renderToString('2^{x^2 - x} = 4', { displayMode: false });
  const html3exp = katex.renderToString('3^{2x-1} < 27', { displayMode: false });
  const htmlFrac = katex.renderToString('y = \\frac{\\sqrt{x+4}-2}{x^2-x}', { displayMode: false });
  const htmlDfrac = katex.renderToString('y = \\dfrac{\\sqrt{x+4}-2}{x^2-x}', { displayMode: false });
  const htmlArray = katex.renderToString('\\begin{array}{c|ccccccc} x & -\\infty & \\qquad & -1 & \\qquad & 2 & \\qquad & +\\infty \\\\ \\hline f\'(x) & \\qquad & + & 0 & - & 0 & + & \\end{array}', { displayMode: true });

  const result = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const div = document.createElement('div');
        div.className = 'prose prose-slate text-base leading-[1.8]';
        div.innerHTML = \`
          <div id="test1">\${${JSON.stringify(html2exp)}}</div>
          <div id="test2">\${${JSON.stringify(html3exp)}}</div>
          <div id="test3">\${${JSON.stringify(htmlFrac)}}</div>
          <div id="test4">\${${JSON.stringify(htmlDfrac)}}</div>
          <div id="test5">\${${JSON.stringify(htmlArray)}}</div>
        \`;
        document.body.appendChild(div);

        function inspectNode(sel) {
          const el = div.querySelector(sel);
          if (!el) return null;
          const cs = window.getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return {
            tagName: el.tagName,
            className: el.className,
            fontSize: cs.fontSize,
            lineHeight: cs.lineHeight,
            fontFamily: cs.fontFamily,
            verticalAlign: cs.verticalAlign,
            height: r.height,
            top: r.top,
            bottom: r.bottom
          };
        }

        const t1 = div.querySelector('#test1');
        const t1_base2 = t1.querySelector('.mord .mord');
        const t1_sup = t1.querySelector('.msupsub');
        const t1_vlist = t1.querySelector('.vlist');
        const t1_x = t1.querySelector('.mord.mathnormal');
        const t1_nestedSup = t1.querySelectorAll('.msupsub')[1];

        const t5 = div.querySelector('#test5');
        const t5_table = t5.querySelector('table, .mtable');
        const t5_vlines = t5.querySelectorAll('.vertical-separator, [style*="border-left"], [style*="border-right"]');
        const t5_hlines = t5.querySelectorAll('.hline, hr, [style*="border-top"], [style*="border-bottom"]');

        return {
          t1: {
            katex: inspectNode('#test1 .katex'),
            base2: {
              text: t1_base2 ? t1_base2.innerText : null,
              cs: t1_base2 ? window.getComputedStyle(t1_base2).fontSize : null,
              rect: t1_base2 ? t1_base2.getBoundingClientRect() : null
            },
            supX: {
              text: t1_x ? t1_x.innerText : null,
              cs: t1_x ? window.getComputedStyle(t1_x).fontSize : null,
              rect: t1_x ? t1_x.getBoundingClientRect() : null
            },
            nested2: {
              cs: t1_nestedSup ? window.getComputedStyle(t1_nestedSup).fontSize : null,
              rect: t1_nestedSup ? t1_nestedSup.getBoundingClientRect() : null
            }
          },
          t3_frac: {
            fracRect: div.querySelector('#test3 .mfrac') ? div.querySelector('#test3 .mfrac').getBoundingClientRect() : null,
            lineRect: div.querySelector('#test3 .frac-line') ? div.querySelector('#test3 .frac-line').getBoundingClientRect() : null,
            katexHeight: div.querySelector('#test3 .katex').getBoundingClientRect().height
          },
          t4_dfrac: {
            fracRect: div.querySelector('#test4 .mfrac') ? div.querySelector('#test4 .mfrac').getBoundingClientRect() : null,
            lineRect: div.querySelector('#test4 .frac-line') ? div.querySelector('#test4 .frac-line').getBoundingClientRect() : null,
            katexHeight: div.querySelector('#test4 .katex').getBoundingClientRect().height
          },
          t5_array: {
            tableFound: Boolean(t5_table),
            tableHtml: t5_table ? t5_table.outerHTML.slice(0, 400) : t5.innerHTML.slice(0, 400),
            vlineCount: t5_vlines.length,
            vlines: Array.from(t5_vlines).map(v => ({
              outer: v.outerHTML.slice(0, 100),
              rect: v.getBoundingClientRect(),
              cs: { height: window.getComputedStyle(v).height, display: window.getComputedStyle(v).display }
            })),
            hlineCount: t5_hlines.length,
            hlines: Array.from(t5_hlines).map(h => ({
              outer: h.outerHTML.slice(0, 100),
              rect: h.getBoundingClientRect()
            }))
          }
        };
      })()
    `,
    returnByValue: true
  });

  console.log('COMPUTED METRICS:\n', JSON.stringify(result.result.value, null, 2));

  ws.close();
  chrome.kill();
}

checkComputed().catch(console.error);
