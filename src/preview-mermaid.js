(function () {
  if (!window.__mdViewToggleMermaid) {
    window.__mdViewToggleMermaid = true;
    const script = document.createElement('script');
    script.src =
      (window.__mdViewToggleMermaidServer ||
        'https://unpkg.com/mermaid/dist/mermaid.min.js');
    script.onload = function () {
      const blocks = document.querySelectorAll('pre > code.language-mermaid');
      blocks.forEach(function (el, i) {
        const div = document.createElement('div');
        div.className = 'mermaid';
        div.id = 'mermaid-' + i;
        div.textContent = el.textContent;
        el.parentElement.replaceWith(div);
      });
      if (window.mermaid && window.mermaid.initialize) {
        window.mermaid.initialize({ startOnLoad: false });
        window.mermaid.run();
      }
    };
    document.head.appendChild(script);
  }
})();
