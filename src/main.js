const appRoot = document.getElementById('app');

async function bootstrap() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  if (path === '/host') {
    const { mountHostApp } = await import('./host/hostApp.js');
    mountHostApp(appRoot);
    return;
  }

  const { mountGameApp } = await import('./gameApp.js');
  mountGameApp(appRoot);
}

bootstrap();
