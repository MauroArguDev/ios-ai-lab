const test = require("node:test");
const assert = require("node:assert/strict");
const Markdown = require("../markdown.js");

test("headings, bold, italic, code and links", () => {
  assert.equal(Markdown.render("# Big"), "<h4>Big</h4>");
  assert.equal(Markdown.render("### Small"), "<h6>Small</h6>");
  assert.equal(Markdown.render("**COW** and *ARC* and `inout`"), "<p><strong>COW</strong> and <em>ARC</em> and <code>inout</code></p>");
  assert.equal(
    Markdown.render("[WWDC](https://developer.apple.com/videos)"),
    '<p><a href="https://developer.apple.com/videos" target="_blank" rel="noopener noreferrer">WWDC</a></p>'
  );
});

test("lists, paragraphs and line breaks", () => {
  assert.equal(Markdown.render("- one\n- two\n\n1. first\n2. second"), "<ul><li>one</li><li>two</li></ul><ol><li>first</li><li>second</li></ol>");
  assert.equal(Markdown.render("line one\nline two\n\nnext"), "<p>line one<br>line two</p><p>next</p>");
});

test("code blocks keep their content as text", () => {
  assert.equal(Markdown.render("```swift\nlet a = **b**\n```"), "<pre><code>let a = **b**</code></pre>");
  assert.equal(Markdown.render("`a * b * c`"), "<p><code>a * b * c</code></p>");
});

test("html and unsafe links are escaped", () => {
  assert.equal(Markdown.render("<img src=x onerror=alert(1)>"), "<p>&lt;img src=x onerror=alert(1)&gt;</p>");
  assert.equal(Markdown.render("[x](javascript:alert(1))"), "<p>[x](javascript:alert(1))</p>");
  assert.equal(Markdown.render('[x](https://a.com/"onmouseover="alert(1))'), '<p><a href="https://a.com/&quot;onmouseover=&quot;alert(1" target="_blank" rel="noopener noreferrer">x</a>)</p>');
});

test("snake_case and multiplication stay plain", () => {
  assert.equal(Markdown.render("is_known_uniquely and 2 * 3 * 4"), "<p>is_known_uniquely and 2 * 3 * 4</p>");
});
