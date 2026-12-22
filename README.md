# Página pessoal de evento

Projeto educacional de página de evento com HTML, CSS, animações e formulário de confirmação de presença.

## Como explorar

Abra `index.html` mantendo os demais arquivos juntos, ou sirva a pasta com um servidor HTTP local.

O formulário funciona em **modo demonstração** por padrão: use um nome fictício. Nenhum nome é armazenado ou enviado; a tela identifica explicitamente esse modo. Não havia um projeto Firebase real configurado no código.

## Ativar o RSVP real

1. Crie ou selecione um aplicativo Web e uma instância do Realtime Database no [console do Firebase](https://console.firebase.google.com/).
2. Copie a configuração pública do aplicativo Web para `firebase-config.js`. Não inclua chaves administrativas ou credenciais privadas.
3. Revise `database.rules.json` e aplique as regras adequadas ao banco **antes** de compartilhar. Se o banco contém outros aplicativos, revise e mescle as regras em vez de substituir tudo.
4. Acompanhe os nomes pelo console administrativo, não pela página pública.

A proposta de regras bloqueia leitura pública e alteração/exclusão de registros existentes, e permite somente novos nomes de 2 a 100 caracteres, com pelo menos uma letra do alfabeto latino (incluindo acentos). O envio público ainda pode sofrer spam; para divulgação ampla, implemente proteção contra abuso (App Check ou backend com limitação de solicitações). A lista pública foi removida para preservar a privacidade dos convidados.

Documentação oficial: [Regras do Realtime Database](https://firebase.google.com/docs/database/security).

O Firebase remoto não foi configurado nem recebeu dados nesta revisão.

## Testes

Com Node.js 24, instale as dependências e execute:

```bash
npm ci
npx playwright install chromium
npm run test:browser
```

Os quatro cenários de interface foram aprovados no Chromium real, com Firebase simulado: demonstração, gravação, tratamento de erro e validação de nome.

Para testar as regras sem acessar o banco real, use Java 25 ou superior e execute:

```bash
npm run test:rules
```

O comando utiliza somente o emulador local, com o identificador fictício `demo-rsvp`. O workflow de CI executa as suítes automaticamente.

**Validação em 22/12/2026:** o emulador local do Realtime Database aceitou a criação válida e rejeitou leitura pública, atualização, exclusão e gravações inválidas. Essa verificação não altera nem comprova as regras de um Firebase real.
