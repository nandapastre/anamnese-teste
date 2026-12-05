# App de anamnese: guia de instalação

O app funciona **direto no tablet, sem internet**. A internet só é usada para **enviar as fichas por e-mail**: sem conexão, a ficha fica guardada numa fila e vai sozinha quando a internet voltar.

## Configurações (área da esteticista › Ajustes)
- **Envio das fichas:** escolha entre **"Enviar na hora para o meu e-mail"** (automático) e **"Só quando eu escolher"**. No modo manual, a ficha fica guardada e é enviada depois, pelo botão **Enviar por e-mail** no histórico da cliente ou em lote.
- **Cópia para a cliente:** quando ligada, a cliente que informar o e-mail recebe uma cópia da ficha em PDF. Isso **exige um domínio verificado na Resend** (com `onboarding@resend.dev`, a Resend só entrega para o e-mail da própria conta).
- **Enviar para o meu e-mail:** manda as fichas em PDF de uma vez, com as opções **Todas as fichas** ou **Por período** (de/até) e **"Só as que ainda não foram enviadas"**. Também dá para incluir o **backup completo** (protegido pela senha de segurança). Envios grandes são divididos em partes. Cada ficha mostra no histórico se já foi **enviada por e-mail**.
- **Backup no aparelho**, **restauração** e **armazenamento** ficam na mesma tela.

## As três páginas
- **index.html (início):** saudação, três categorias (Faciais, Corporais, Tratamentos) e a entrada da área da esteticista. Cada categoria abre os seus procedimentos.
- **ficha.html:** a ficha que a cliente preenche e assina. As perguntas mudam conforme o procedimento.
- **area.html (área da esteticista):** protegida por PIN. Tem painel, clientes (com resumo, histórico, evolução e cadastro) e a tela de **Backup e envios**.

## Onde ficam os dados
- Tudo fica **guardado no próprio tablet**, no banco interno do navegador (IndexedDB). Os dados não ficam num servidor.
- **Fazer backup é essencial.** Se o tablet quebrar, for trocado ou tiver os dados do navegador apagados, só o backup recupera as informações. Na área, em **Backup**, baixe o arquivo (ele vem protegido pela senha de segurança) e guarde no Google Drive ou no computador. O painel avisa quando o último backup tem mais de 7 dias.
- **Os PDFs das fichas também chegam por e-mail**, o que funciona como uma segunda cópia das fichas. Cadastros, atendimentos, avaliações e medidas ficam só no tablet e no backup.
- **Cada aparelho tem os seus dados.** O que é registrado no tablet não aparece no celular. Para levar tudo para outro aparelho, use **Restaurar backup**.

## Formulários (a esteticista cria e edita)
Na área da esteticista, em **Formulários**:
- **Criar procedimento:** nome, categoria (Faciais, Corporais ou Tratamentos), descrição, ilustração, tipo de avaliação e se acompanha a evolução das medidas.
- **Perguntas:** dá para incluir, editar, reordenar e excluir. Os tipos de resposta são Sim/Não (com campo de detalhe opcional), texto curto, texto longo, escolha única, várias escolhas (com "Outro") e data. Cada pergunta pode ser **obrigatória**, e as de Sim/Não podem aparecer em **Pontos de atenção**.
- **Blocos prontos:** Saúde geral, Saúde da pele, Pernas e circulação e outros entram com um toque.
- Também dá para **ocultar** um procedimento da home, **duplicar** e **restaurar o original** dos procedimentos padrão.
- **Termo de responsabilidade:** o texto é editável.
- Cada ficha guarda a estrutura do dia em que foi preenchida. **Editar ou excluir perguntas não altera fichas antigas.**
- Os formulários entram no backup.

## Ficha por link (cliente preenche no celular)
- Na área, em **Painel › Enviar ficha por link** (cliente nova) ou no **Resumo** de uma cliente (**Enviar link**), a esteticista escolhe o procedimento. O app cria o link e abre o **WhatsApp** com a mensagem pronta. Também dá para copiar ou compartilhar.
- A cliente abre o link no celular, preenche, assina e envia. Ela pode baixar uma cópia.
- **Segurança:** a ficha sai do celular da cliente **trancada com a chave do tablet**. O servidor só guarda a versão trancada, e só o tablet consegue abrir. Quando o tablet recebe a ficha, ela é apagada do servidor. A chave entra no backup, então guarde o backup.
- O tablet busca as fichas novas sozinho quando está com internet: ao abrir o app e a cada 2 minutos. A esteticista recebe um e-mail avisando que chegou uma ficha. Depois de recebida, a ficha segue as regras de envio de Ajustes, como qualquer outra.
- Cada link vale por 7 dias (`linkDias` no `config.js`) e só pode ser usado uma vez. No painel aparecem os links enviados e o status de cada um (aguardando, recebida, expirado), com a opção de cancelar.
- **Precisa da Vercel com o Upstash Redis.** No GitHub Pages essa função não existe, e os botões de link ficam escondidos.

### Configurar a caixa de entrada (Upstash Redis)
1. Na Vercel, abra o projeto › **Storage** (ou Marketplace) › **Upstash** › **Redis** › Create, e conecte ao projeto. O plano gratuito basta.
2. A Vercel cria sozinha as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN`. A função `api/remoto.js` também aceita `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.
3. Publique de novo (Redeploy). Ela usa o mesmo `FICHA_TOKEN` do e-mail.

## Compartilhar pelo WhatsApp
Na ficha recém-enviada, em cada ficha do histórico e no relatório de evolução, o botão **Compartilhar** abre o menu do tablet (WhatsApp, e-mail, AirDrop, Salvar em Arquivos...). Assim a Sabrina manda o PDF para a cliente pelo WhatsApp sem depender da Resend nem de domínio. No computador, o botão baixa o arquivo.

## E-mail com ou sem domínio próprio
- **Sem domínio:** o remetente é `onboarding@resend.dev`, que só entrega para o e-mail da conta da Resend. Crie a conta da Resend com **o mesmo e-mail** que a Sabrina cadastrar no app (pode ser Gmail): as fichas, os lotes e os códigos de recuperação chegam normalmente. A cópia automática para a cliente **não** funciona nesse caso, mas dá para usar o WhatsApp.
- **Com domínio** (ex.: sabrinagaldino.com.br): envia para qualquer pessoa, inclusive para clientes com Gmail.

## Segurança
- **Primeiro acesso à área:** a esteticista cria o **PIN**, a **senha de segurança** e cadastra o **e-mail dela**. As fichas são enviadas para esse e-mail, e ela pode trocá-lo em Ajustes.
- **PIN de 4 dígitos:** abre a área. Ela bloqueia sozinha depois de 5 minutos sem uso e tem o botão **Bloquear**.
- **Senha de segurança:** protege os backups e é um dos caminhos para recuperar o PIN. **Sem ela, não dá para abrir um backup antigo**, então guarde num lugar seguro. Dá para trocá-la em Ajustes.
- **Esqueceu o PIN ou a senha?** Em **Esqueci o PIN**, ela escolhe entre usar a senha de segurança ou **receber um código de 6 números no e-mail cadastrado** (válido por 15 minutos e só com internet). Com o código, ela cria um PIN novo e, se quiser, uma senha nova.
- **As senhas nunca são enviadas por e-mail.** O app não guarda as senhas em si, só um "resumo" criptográfico delas, e por isso não teria como enviá-las. O e-mail recebe apenas o código para criar senhas novas.
- Os dados de saúde ficam no tablet. **Ative o bloqueio de tela do tablet** (código ou Face ID) e a função de localizar o aparelho.

## Instalação

### 1. Publicar na Vercel
Suba a pasta inteira na Vercel. Ela publica as páginas e a função de e-mail (`api/enviar-ficha.js`), sem precisar de build.

### 2. E-mail (Resend)
1. Crie uma conta em resend.com e gere uma **API Key**.
2. Para ter um remetente com o nome do studio, verifique um domínio. Sem domínio, use `onboarding@resend.dev`: nesse caso a Resend só entrega para o e-mail da própria conta, então crie a conta com o e-mail da esteticista.
3. Na Vercel, em **Settings › Environment Variables**, cadastre:
   - `RESEND_API_KEY`: a chave da Resend
   - `EMAIL_DESTINO` (reserva): o e-mail da esteticista. O app usa o e-mail cadastrado nele, e este só vale se nenhum tiver sido cadastrado
   - `EMAIL_REMETENTE`: por exemplo `Fichas de Anamnese <anamnese@dominio.com.br>` ou `onboarding@resend.dev`
   - `FICHA_TOKEN`: um código qualquer, por exemplo `sg-2026-xyz`
   - `NOME_STUDIO` (opcional): nome que assina o e-mail enviado à cliente, por exemplo `Sabrina Galdino`
4. Coloque o mesmo código de `FICHA_TOKEN` em `emailToken`, no `config.js`, e publique de novo.

### 3. Instalar no tablet
1. Abra o endereço do app **com internet**. O app é guardado no tablet nesse primeiro acesso.
2. **iPad:** Safari › Compartilhar › **Adicionar à Tela de Início**. **Android:** Chrome › menu › **Instalar app**.
3. Use sempre pelo ícone da tela inicial. Assim ele abre como app, funciona sem internet e o sistema não apaga os dados.
4. Na primeira vez, entre na **Área da esteticista**, crie o PIN e a senha de segurança.

## Atualizações
Depois de mudar qualquer arquivo, aumente a `VERSAO` no `sw.js` (por exemplo, de `anamnese-v1` para `anamnese-v2`) e publique. O tablet baixa a versão nova na próxima vez que abrir com internet. **Os dados não são apagados.**

## Arquivos
| Arquivo | Para que serve |
|---|---|
| `config.js` | Nome, rodapé, cores, tempo de bloqueio, e-mail e o modo de exemplo (`exemplos`) |
| `ficha.js` | Procedimentos, perguntas, avaliações, medidas da evolução, termo e PDFs |
| `dados.js` | Banco no tablet, fila de e-mail e backup |
| `pin.js` | PIN e senha de segurança |
| `ui.js`, `estilo.css`, `cenas.js` | Visual, ícones e ilustrações |
| `fonts/`, `fonts.css`, `vendor/` | Fontes e gerador de PDF guardados no app (funcionam sem internet) |
| `sw.js`, `manifest.webmanifest`, `icons/` | App instalável e funcionamento sem internet |
| `api/enviar-ficha.js` | Função da Vercel que envia os e-mails (ficha, cópia para a cliente e lotes) |
| `api/remoto.js`, `remota.html`, `cripto.js` | Ficha por link: caixa de entrada, página da cliente e criptografia |

## Personalizar
- **Procedimentos e perguntas:** `PROCEDIMENTOS` e os blocos `M`, no `ficha.js`. Com `alert:'...'`, um "Sim" naquela pergunta aparece em "Pontos de atenção".
- **Medidas da evolução:** `MEDIDAS`, no `ficha.js`.
- **Nome do app na tela inicial:** `manifest.webmanifest`.
- As perguntas são uma base comum de anamnese estética. **A esteticista deve revisar** se atendem ao protocolo dela.
