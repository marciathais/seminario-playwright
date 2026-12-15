import { test, expect, type Page } from '@playwright/test';

const URL = process.env.GAME_URL ?? 'https://gabrielecirulli.github.io/2048/';
const score = (page: Page) => page.locator('.score-container');

// Estado conhecido: o jogo original armazena a grade por coluna (x).
// A chave gameState é usada pelo LocalStorageManager da aplicação.
async function prepareMerge(page: Page) {
  const state = {
    grid: { size: 4, cells: Array.from({ length: 4 }, (_, x) =>
      Array.from({ length: 4 }, (_, y) =>
        y === 0 && x < 2 ? { position: { x, y }, value: 2 } : null)) },
    score: 0, over: false, won: false, keepPlaying: false,
  };
  // Executa antes do código do jogo, mas apenas uma vez por aba.
  // O marcador no sessionStorage evita resemear no reload de G03.
  await page.addInitScript((initial) => {
    if (!sessionStorage.getItem('vv-seeded')) {
      localStorage.setItem('gameState', JSON.stringify(initial));
      sessionStorage.setItem('vv-seeded', '1');
    }
  }, state);
  await page.goto(URL);
  await expect(page.locator('.tile-container > .tile')).toHaveCount(2);
}

// O jogo inclui temporariamente um filho .score-addition com "+4".
// Ler apenas o nó de texto direto do placar, evitando um timeout artificial.
async function currentScore(page: Page) {
  return score(page).evaluate(el =>
    Number(Array.from(el.childNodes)
      .filter(n => n.nodeType === Node.TEXT_NODE)
      .map(n => n.textContent).join('').trim()));
}

async function assertMerged(page: Page) {
  await expect.poll(() => currentScore(page)).toBe(4);
  await expect(page.locator('.tile-4.tile-position-1-1')).toBeVisible();
}

test('G01 - reinicia com duas peças e placar zero', async ({ page }) => {
  await prepareMerge(page);
  await page.keyboard.press('ArrowLeft');
  await assertMerged(page);
  await page.getByText('New Game', { exact: true }).click();
  await expect(page.locator('.tile-container > .tile')).toHaveCount(2);
  await expect(score(page)).toHaveText('0');
});

test('G02 - funde 2 + 2 e soma quatro pontos', async ({ page }) => {
  await prepareMerge(page);
  await page.keyboard.press('ArrowLeft');
  await assertMerged(page);
});

test('G03 - mantém a pontuação e a peça após reload', async ({ page }) => {
  await prepareMerge(page);
  await page.keyboard.press('ArrowLeft');
  await assertMerged(page);
  await page.reload();
  await assertMerged(page);
});
