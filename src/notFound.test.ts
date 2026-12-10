import { describe, expect, it } from 'vitest';
import page from '../public/404.html?raw';

// Run public/404.html's script as if GitHub Pages served it for `path`.
function visit(path: string) {
  document.body.innerHTML = page.match(/<body>([\s\S]*)<\/body>/)![1];
  window.history.pushState({}, '', path);
  new Function(page.match(/<script>([\s\S]*?)<\/script>/)![1])();
  return document.getElementById('code')!.textContent;
}

describe('404.html', () => {
  it.each([
    ['/i-just-wanted-a-login-form/nope', '404'],
    ['/i-just-wanted-a-login-form/teapot', '418'],
    ['/i-just-wanted-a-login-form/.env', '403'],
    ['/i-just-wanted-a-login-form/wp-login.php', '410'],
    ['/i-just-wanted-a-login-form/login', '501'],
    ['/i-just-wanted-a-login-form/logout', '200'],
  ])('%s shows %s', (path, code) => {
    expect(visit(path)).toBe(code);
  });
});
