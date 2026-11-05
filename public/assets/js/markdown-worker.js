// Worker de Markdown para Numination
self.window = self;
self.document = {
  getElementById: function () { return null; },
  createElement: function () { return { textContent: '', style: {}, href: '', download: '', click: function () {} }; },
  head: { appendChild: function () {} },
  body: { appendChild: function () {} },
};
try {
  importScripts('/assets/js/escritura.js');
} catch (e) {
  self.postMessage({ ok: false, error: 'importScripts failed: ' + (e && e.message) });
}
self.onmessage = function (e) {
  try {
    var text = e.data;
    var html = (self.Escritura && typeof self.Escritura.render === 'function')
      ? self.Escritura.render(text)
      : String(text);
    self.postMessage({ ok: true, html: html });
  } catch (err) {
    self.postMessage({ ok: false, error: (err && err.message) || 'render error' });
  }
};