# Seminário V&V: automação de testes web com Playwright

Projeto do seminário de Verificação e Validação de Software (UFCG, Ciência da Computação). Aplica o [Playwright](https://playwright.dev/) (TypeScript + Playwright Test) em dois projetos públicos de código aberto, com cenários de regra de negócio e de persistência.

| Projeto | Aplicação | Característica | Arquivo de testes |
|---|---|---|---|
| 2048 | https://gabrielecirulli.github.io/2048/ | Jogo com regras discretas, elementos no DOM | `tests/game.spec.ts` |
| Excalidraw | https://excalidraw.com/ | Editor gráfico em canvas, estado salvo no `localStorage` | `tests/draw.spec.ts` |

> Estudo exploratório: os testes cobrem poucos cenários e não representam cobertura integral das aplicações.

## Casos de teste

| ID | Cenário | Resultado esperado |
|---|---|---|
| G01 | Reiniciar partida com pontuação não nula (`New Game`) | 2 peças e placar zero |
| G02 | Fundir duas peças de valor 2 (seta à esquerda) | Peça 4 na posição esperada e placar 4 |
| G03 | Recarregar a página após a fusão | Placar e peça preservados |
| E01 | Desenhar um retângulo no canvas vazio | Um retângulo persistido |
| E02 | Desfazer a criação (`Ctrl/Cmd+Z`) | Nenhum retângulo ativo |
| E03 | Recarregar a página após desenhar | Retângulo preservado e canvas disponível |

Os testes rodam em **Chromium, Firefox e WebKit**: 6 casos × 3 engines = 18 execuções por rodada.

## Pré-requisitos

- [Node.js](https://nodejs.org/) LTS
- [Git](https://git-scm.com/)
- Python 3 (apenas para servir o 2048 localmente, opcional)
- Acesso à internet (os testes usam os sites públicos por padrão)

## Instalação

```powershell
git clone https://github.com/marciathais/seminario-playwright.git
cd seminario-playwright
npm ci
npx playwright install chromium firefox webkit
```

No Linux, se faltar alguma biblioteca do sistema: `npx playwright install --with-deps`.

> No PowerShell, se aparecer o erro "a execução de scripts foi desabilitada", rode uma vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` ou use `npx.cmd` no lugar de `npx`.

## Executando os testes

```powershell
# Todos os testes, nas três engines
npx playwright test

# Apenas um projeto
npx playwright test game.spec.ts
npx playwright test draw.spec.ts

# Apenas uma engine
npx playwright test --project=chromium

# Um caso específico, com navegador visível
npx playwright test game.spec.ts -g G02 --project=chromium --headed

# Depuração passo a passo
npx playwright test game.spec.ts -g G02 --project=chromium --debug
```

### Relatório e trace

```powershell
npx playwright show-report
npx playwright show-trace test-results\<pasta-do-teste>\trace.zip
```

Cada execução gera `playwright-report/` (HTML), `results.json` e, nas falhas, screenshot, vídeo e trace em `test-results/`. A próxima execução sobrescreve esses artefatos, então copie-os antes de rodar de novo se quiser guardar uma rodada.

## Usando o 2048 localmente (opcional)

Para não depender do site público, clone o jogo e sirva localmente:

```powershell
git clone https://github.com/gabrielecirulli/2048
python -m http.server 8000 --directory 2048
```

Em outro terminal, aponte os testes para o servidor local:

```powershell
# PowerShell
$env:GAME_URL="http://localhost:8000"
npx playwright test game.spec.ts

# Linux/macOS
GAME_URL=http://localhost:8000 npx playwright test game.spec.ts
```

O Excalidraw também aceita outro endereço pela variável `DRAW_URL`.

## Configuração

Definida em `playwright.config.ts`:

- 1 worker e **sem retries**, para não esconder instabilidade
- viewport fixo de 1280×800 e locale `en-US`
- trace, screenshot e vídeo mantidos apenas em caso de falha
- relatórios: lista no terminal, HTML e JSON

## Estrutura

```
.
├── playwright.config.ts   # configuração e projetos (engines)
├── tests/
│   ├── game.spec.ts       # 2048: G01–G03
│   └── draw.spec.ts       # Excalidraw: E01–E03
├── package.json
└── package-lock.json
```

As pastas `node_modules/`, `test-results/`, `playwright-report/` e `2048/` não são versionadas (ver `.gitignore`).

## Observações

- **Estado conhecido no 2048:** o G01–G03 usam `addInitScript` para gravar um tabuleiro inicial no `localStorage`, evitando depender do sorteio aleatório do jogo.
- **Canvas no Excalidraw:** o retângulo não existe como elemento HTML. Os testes desenham com o mouse (coordenadas fixas) e verificam o estado salvo no `localStorage` com `expect.poll`. Ler o storage não prova, sozinho, que a renderização está correta.
- **Interface pública:** os sites podem mudar (textos, atalhos, chaves de armazenamento). Se um teste falhar, confira o trace antes de concluir se o problema é da aplicação, do script ou do ambiente.

## Resultados

_Preencher após as rodadas: aprovados, reprovados e causa de cada falha (aplicação, script ou ambiente), versão do Playwright, sistema operacional e data de execução._

## Referências

- Playwright: https://playwright.dev/docs/intro
- 2048: https://github.com/gabrielecirulli/2048
- Excalidraw: https://github.com/excalidraw/excalidraw