export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="bg" class="dark">
  <head>
    <meta charset="utf-8" />
    <title>Nur Studio — Временна грешка при зареждане</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.55 system-ui, -apple-system, sans-serif; background: #050914; color: #f8fafc; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2.25rem; background: #0b1222; border: 1px solid rgba(245, 199, 107, 0.28); border-radius: 1.25rem; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55); }
      .badge { width: 3rem; height: 3rem; border-radius: 999px; margin: 0 auto 1rem; display: grid; place-items: center; background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.4); color: #34d399; font-size: 1.5rem; font-weight: 700; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; color: #fde68a; }
      p { color: #94a3b8; margin: 0 0 1.5rem; font-size: 0.9rem; }
      .actions { display: flex; gap: 0.65rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.6rem 1.1rem; border-radius: 0.75rem; font: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #10b981; color: #022c22; }
      .secondary { background: #111827; color: #e2e8f0; border-color: #1f2937; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="badge">ن</div>
      <h1>Временна грешка при зареждане</h1>
      <p>Възникна неочаквано сървърно прекъсване. Моля, опитайте да презаредите страницата или се върнете към началото.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Презареди</button>
        <a class="secondary" href="/">Към началото</a>
      </div>
    </div>
  </body>
</html>`;
}
