import { writeFileSync } from "node:fs";

const targets = await (await fetch("http://127.0.0.1:9222/json/list")).json();
const target = targets.find((item) => item.type === "page" && (item.url === "about:blank" || item.url.startsWith("http://127.0.0.1:4173")));
if (!target) {
  throw new Error("No blank page target found");
}

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let nextId = 0;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  }
});

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

await send("Page.enable");
await send("Runtime.enable");
await send("Page.navigate", { url: "http://127.0.0.1:4173" });
await new Promise((resolve) => setTimeout(resolve, 1200));

for (const width of [320, 768, 1440]) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await new Promise((resolve) => setTimeout(resolve, 150));
  const response = await send("Runtime.evaluate", {
    expression: `(() => {
      const root = document.documentElement;
      const overflow = [...document.querySelectorAll('*')]
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            tag: element.tagName,
            className: String(element.className).slice(0, 120),
            text: (element.innerText || '').slice(0, 80),
            left: Math.round(rect.left * 10) / 10,
            right: Math.round(rect.right * 10) / 10,
            width: Math.round(rect.width * 10) / 10,
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          };
        })
        .filter((item) => item.right > root.clientWidth + 0.5 || item.left < -0.5 || item.scrollWidth > item.clientWidth + 1)
        .slice(0, 20);
      return {
        viewport: root.clientWidth,
        documentScrollWidth: root.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        overflow,
      };
    })()`,
    returnByValue: true,
  });
  console.log(JSON.stringify({ width, ...response.result.value }, null, 2));
  const screenshot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
    fromSurface: true,
  });
  writeFileSync(`.frontcraft/qa/shots/cdp-${width}.png`, Buffer.from(screenshot.data, "base64"));
}

await send("Emulation.setDeviceMetricsOverride", {
  width: 320,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
});
const auditResponse = await send("Runtime.evaluate", {
  expression: `(() => {
    const visible = [...document.querySelectorAll('body *')].filter((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0 &&
        !element.closest('.sr-only') && !element.classList.contains('skip-link');
    });
    const numeric = document.querySelector('.baseline-table td.numeric');
    const sourceLink = document.querySelector('.source-link');
    const reel = document.querySelector('.table-reel');
    const numericStyle = numeric ? getComputedStyle(numeric) : null;
    const sourceStyle = sourceLink ? getComputedStyle(sourceLink) : null;
    const reelStyle = reel ? getComputedStyle(reel) : null;
    return {
      lang: document.documentElement.lang,
      h1Count: document.querySelectorAll('h1').length,
      mainCount: document.querySelectorAll('main').length,
      tableRows: document.querySelectorAll('.baseline-table tbody tr').length,
      captionLength: document.querySelector('table caption')?.textContent.trim().length || 0,
      sourceLinks: document.querySelectorAll('.source-link').length,
      naBadges: [...document.querySelectorAll('.badge-na')].filter((element) => element.textContent.includes('N/A')).length,
      minimumVisibleFontSize: Math.min(...visible.map((element) => Number.parseFloat(getComputedStyle(element).fontSize))),
      numeric: numericStyle ? {
        fontVariantNumeric: numericStyle.fontVariantNumeric,
        textAlign: numericStyle.textAlign,
        fontFamily: numericStyle.fontFamily,
      } : null,
      sourceLink: sourceStyle ? {
        textDecorationLine: sourceStyle.textDecorationLine,
        minBlockSize: sourceStyle.minBlockSize,
      } : null,
      reel: reel ? {
        tabIndex: reel.tabIndex,
        role: reel.getAttribute('role'),
        label: reel.getAttribute('aria-label'),
        overflowX: reelStyle.overflowX,
      } : null,
      clippedVisibleElements: visible.filter((element) => {
        const style = getComputedStyle(element);
        return style.overflow === 'hidden' && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 1;
      }).map((element) => ({ tag: element.tagName, className: String(element.className).slice(0, 100) })).slice(0, 10),
    };
  })()`,
  returnByValue: true,
});
console.log("AUDIT", JSON.stringify(auditResponse.result.value, null, 2));

const spacingResponse = await send("Runtime.evaluate", {
  expression: `(() => {
    const style = document.createElement('style');
    style.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';
    document.head.appendChild(style);
    const root = document.documentElement;
    const clippedElements = [...document.querySelectorAll('body *')].filter((element) => {
      const computed = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return computed.display !== 'none' && computed.visibility !== 'hidden' && rect.width > 0 && rect.height > 0 &&
        !element.classList.contains('skip-link') && !element.closest('.sr-only') &&
        computed.overflow === 'hidden' && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 1;
    }).map((element) => ({ tag: element.tagName, className: String(element.className).slice(0, 120), text: (element.innerText || '').slice(0, 80) }));
    const result = {
      viewport: root.clientWidth,
      documentScrollWidth: root.scrollWidth,
      clipped: clippedElements.length,
      clippedElements,
    };
    style.remove();
    return result;
  })()`,
  returnByValue: true,
});
console.log("TEXT_SPACING", JSON.stringify(spacingResponse.result.value, null, 2));

socket.close();
