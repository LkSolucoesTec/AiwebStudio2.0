# AIWebStudio 2.0 — Performance Patch V1

- Lenis: tempo do ticker GSAP convertido de segundos para milissegundos; duração 0,8 e multiplicador 1,1; RAF único.
- Navegação centralizada, incluindo CTAs com movimento reduzido, retorno ao topo e navegação entre rotas.
- Menu expandido fecha ao selecionar seção; menu fechado fica inerte.
- Hero: reutilização de tweens quickTo, limpeza e ausência de parallax por toque.
- Projetos: scrub 0,4, distância reduzida, pin responsivo e alternativa de scroll horizontal nativo.
- Cursor: posição atualizada por RAF sem renderização React por movimento.
- Lab: gradiente calculado no resize, listener removido no cleanup.
- Vite: plugin singlefile desativado para permitir chunks; dependências e lockfile originais mantidos.
- Assets, textos e direção artística preservados. Contatos, logo e showreel não alterados.

## Executar
Node.js 22.12+ (ou 24 LTS). Na pasta com package.json:

```sh
npm ci
npm run dev
```

Abra a URL exibida. Para validar produção: `npm run build` e `npm run preview`.

## Validação e limitações
A transpilação sintática dos arquivos TypeScript foi verificada com TypeScript global. O ambiente de trabalho não conseguiu resolver registry.npmjs.org e não possuía todos os pacotes em cache. Portanto npm ci, build completo, typecheck com dependências e testes no navegador não foram concluídos. A melhora de performance ainda precisa ser medida no navegador. Testar scroll, menu, projetos, Lab, navegação entre cases e movimento reduzido antes do deploy.
