import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStandaloneHtml, fontFaceCss, assertSelfContained } from '../lib/inline-html.mjs';

test('monta HTML autocontido com CSS inline e sem script/link/rede', () => {
  const html = buildStandaloneHtml({
    lang: 'pt-BR',
    title: 'Catálogo',
    htmlClass: 'dark',
    css: 'body{color:#111}',
    bodyHtml: '<div id="root"><p>Olá</p><script>alert(1)</script></div>',
  });
  assert.match(html, /<style>body\{color:#111\}<\/style>/);
  assert.match(html, /<html lang="pt-BR" class="dark">/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /<link/i);
  assert.doesNotThrow(() => assertSelfContained(html));
});

test('assertSelfContained recusa recursos externos', () => {
  assert.throws(() => assertSelfContained('<img src="https://x.com/a.png">'), /externo/);
  assert.throws(() => assertSelfContained('<style>@import url(https://a.b/c.css);</style>'), /externo/);
  assert.throws(() => assertSelfContained('<style>a{background:url("/assets/x.png")}</style>'), /externo/);
  assert.doesNotThrow(() => assertSelfContained('<a href="https://x.com">link</a><img src="data:image/png;base64,AA">'));
});

test('fontFaceCss embute a fonte em base64', () => {
  const css = fontFaceCss({ family: 'DM Sans Variable', weight: '100 1000', data: Buffer.from('abc') });
  assert.match(css, /font-family:\s*'DM Sans Variable'/);
  assert.match(css, /src:\s*url\(data:font\/woff2;base64,YWJj\)/);
  assert.match(css, /font-weight:\s*100 1000/);
});

test('escapa o título', () => {
  const html = buildStandaloneHtml({ lang: 'pt-BR', title: 'A <b> & "c"', css: '', bodyHtml: '' });
  assert.match(html, /<title>A &lt;b&gt; &amp; "c"<\/title>/);
});
