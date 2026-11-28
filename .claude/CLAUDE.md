# formulario-ul

Depois de qualquer build deste site, publique na Vercel. O painel local não basta: o deploy de produção precisa ficar igual ao que acabou de ser gerado.

O CLI global (`vercel` 65) falha com `fetch failed` nesta máquina. Use:

```bash
export PATH="/opt/homebrew/opt/node@22/bin:/opt/homebrew/bin:$PATH"
npx --yes vercel@48.1.6 --prod --yes
```

O projeto ligado é `formulario-ul` (URL: https://formulario-ul.vercel.app). Não crie outro projeto.

Não peça para o usuário rodar o deploy. Faça você. Confirme a URL de produção no final.

Depois de cada bloco de trabalho, faça commit e push em `origin`. Não espere o usuário pedir de novo. Não commite o Excel original nem arquivos com dado pessoal.
