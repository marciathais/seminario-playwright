import { test, expect, type Page } from '@playwright/test';
const URL = process.env.DRAW_URL ?? 'https://excalidraw.com/';

type StoredShape = { type: string; isDeleted?: boolean; width: number; height: number };

// O app salva elementos no localStorage (chave excalidraw).
// A leitura é uma evidência interna: não substitui a inspeção visual.
async function rectangles(page: Page): Promise<StoredShape[]> {
  return page.evaluate(() => {
    const raw = localStorage.getItem('excalidraw');
    const elements = raw ? JSON.parse(raw) : [];
    return elements.filter((e: StoredShape) => e.type === 'rectangle' && !e.isDeleted);
  });
}

async function openEditor(page: Page) {
  await page.goto(URL);
  // Em caso de diálogo introdutório na versão servida, inspecionar e
  // acrescentar a ação explícita de fechar antes de rodar a avaliação.
  await expect(page.locator('.excalidraw canvas').first()).toBeVisible();
  await expect.poll(async () => (await rectangles(page)).length).toBe(0);
}

async function drawRectangle(page: Page) {
  // Atalho R é usado na interface em inglês; confirmar na versão escolhida.
  await page.keyboard.press('Escape');
  await page.keyboard.press('r');
  // Área central, longe da barra e menus; viewport fixo na configuração.
  await page.mouse.move(420, 300);
  await page.mouse.down();
  await page.mouse.move(680, 480, { steps: 12 });
  await page.mouse.up();
  await expect.poll(async () => (await rectangles(page)).length).toBe(1);
  const [shape] = await rectangles(page);
  expect(shape.width).toBeGreaterThan(0);
  expect(shape.height).toBeGreaterThan(0);
}

test('E01 - cria retângulo', async ({ page }) => {
  await openEditor(page);
  await drawRectangle(page);
  await page.screenshot({ path: test.info().outputPath('rectangle.png') });
});

test('E02 - desfaz criação', async ({ page }) => {
  await openEditor(page);
  await drawRectangle(page);
  await page.keyboard.press('Escape');
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(async () => (await rectangles(page)).length).toBe(0);
});

test('E03 - conserva retângulo após recarregar', async ({ page }) => {
  await openEditor(page);
  await drawRectangle(page);
  const before = await rectangles(page);
  await page.reload();
  await expect(page.locator('.excalidraw canvas').first()).toBeVisible();
  await expect.poll(() => rectangles(page)).toEqual(before);
  await page.screenshot({ path: test.info().outputPath('restored.png') });
});
