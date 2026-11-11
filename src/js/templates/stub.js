/* Placeholder for screens whose template is not built yet. It keeps the chapter flow testable. Remove before Alpha. */
SF.templates.stub = {
  layout: 'story',
  render: function (sc, ctx) {
    ctx.main.innerHTML = '<section class="sf-panel sf-panel--soft"><span class="sf-badge sf-badge--tag">Placeholder</span><h1 class="sf-h2">' + SF.h(sc.title) + '</h1><p class="sf-body" style="color:var(--sf-fg-muted)">' + SF.h(sc.note || 'This screen is not built yet.') + '</p></section>';
  }
};
