# ✦ LIFE OS — Meu Assistente Pessoal

Painel de organização pessoal para funcionar **sem backend** e publicar no **GitHub Pages**. Interface adaptável a desktop, tablet e celular, com tema escuro e claro.

## 1. Arquitetura

```text
life-os/
├── index.html        # pontos de montagem e scripts
├── css/
│   ├── style.css     # tokens, layout, tema e principais cards
│   ├── components.css# formulários, modais e calendários
│   └── responsive.css# breakpoints de responsividade
├── js/
│   ├── app.js        # estado da interface, navegação e eventos
│   ├── storage.js    # estado inicial, persistência e backup
│   ├── schedule.js   # aritmética de datas, escala e ocorrências
│   ├── ui.js         # componentes e formulários reutilizáveis
│   ├── calendar.js   # calendário dinâmico 2027–2035
│   ├── dashboard.js  # resumo e prioridades
│   ├── tasks.js      # pesquisa/filtros
│   ├── studies.js    # cronômetro, estudos e histórico
│   ├── gym.js        # treino semanal
│   ├── meals.js      # organização alimentar
│   ├── goals.js      # metas diárias/semanais/mensais
│   ├── reports.js    # indicadores e Chart.js
│   └── settings.js   # perfil, escala e backup
└── README.md
```

Cada módulo exporta funções específicas para `app.js`. `storage.js` guarda o estado sob a chave `life-os:v1`. `schedule.js` tem funções puras compartilhadas entre calendário e módulos. `ui.js` centraliza os esquemas de campo, validações basilares e os componentes de interface. Comentários próximos de funções e camadas explicam as decisões centrais.

## 2. Execução no VS Code

1. Descompacte o projeto e abra a pasta `life-os` no VS Code.
2. Instale a extensão **Live Server** ou use outro servidor HTTP estático local.
3. Clique com o botão direito em `index.html` → **Open with Live Server**.
4. Abra o endereço fornecido (normalmente `http://127.0.0.1:5500`).

**Importante:** os módulos ES6 (`type="module"`) são bloqueados por muitos navegadores se você usar `file://`. O servidor local é apenas para servir arquivos estáticos durante o desenvolvimento; o aplicativo não usa uma API nem backend.

## 3. Publicar gratuitamente no GitHub Pages

1. Crie um repositório no GitHub e envie **o conteúdo** da pasta `life-os` para a raiz (com `index.html` na raiz).
2. Em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch `main` e a pasta `/ (root)`; salve.
4. Aguarde a página publicada pelo GitHub Pages. A aplicação usa caminhos relativos e funciona em URLs com subdiretórios.

## 4. Funcionalidades e modelos

- **Dashboard:** saudação, relógio, escala do dia, prioridades, indicadores, horários futuros e atualização imediata de status.
- **Rotina:** sugestões editáveis diferentes para os dias de trabalho e folga. A rotina tem check-ins diários independentes.
- **Calendário:** abrange 108 meses, de janeiro de 2027 a dezembro de 2035, inclusive os anos bissextos. A quantidade exata de dias é calculada por `Date`, nunca cadastrada manualmente. Escolher um dia exibe compromissos, sessões, academia, refeições e rotinas. É possível adicionar compromisso para a data escolhida.
- **Escala 12x36:** data-base inicial `2026-12-21`, marcada como trabalho, com expediente `07:00–19:00`. Em **Configurações**, modifique a data-base ou o tipo do dia de referência. A diferença entre dias é calculada em UTC para não sofrer efeitos de horário de verão.
- **Compromissos:** edição, exclusão, categorias, prioridades, recorrência diária, semanal ou segundo escala, busca e estados por ocorrência. O filtro mostra 30 dias a partir da data indicada.
- **Estudos:** modelos datados ou recorrentes por tipo de dia, cronômetro, Pomodoro de 25 minutos + 5 de pausa e horas previstas registradas ao concluir sessões. O cronômetro em andamento não persiste após fechar a página.
- **Academia:** dias da semana em números separados por vírgula (`0=domingo`, `1=segunda`, ..., `6=sábado`), duração e situação por data.
- **Alimentação:** sugestões para dois tipos de dia, facilmente editáveis. Não é orientação dietética.
- **Metas:** check-ins diários, progresso por período e sequência estimada de dias.
- **Relatórios:** indicadores dos últimos 30 dias e gráficos semanal, mensal e circular a partir das atividades reais. Chart.js precisa estar acessível pela internet; indicadores textuais funcionam sem ele.
- **Lembretes:** painel de alertas visuais; notificações do navegador exigem permissão, normalmente HTTPS ou localhost, e **só funcionam com a página aberta**.
- **Configurações:** tema, nome, cor, horários de trabalho, metas de estudo, exportar/importar backup JSON e restauração protegida por confirmação.

**Estado por ocorrência:** itens recorrentes não compartilham um único `status` global. Ao escolher Concluído, Pendente ou Não realizado, o aplicativo grava `coleção:id:data` em `logs`, permitindo modificar uma sessão sem modificar as demais.

## 5. Dados e privacidade

Todos os registros ficam no **LocalStorage daquele navegador, naquele dispositivo e naquela origem**. Dados usados no domínio publicado não aparecem automaticamente no `localhost` nem em outro aparelho. O LocalStorage **não sincroniza** dispositivos e pode ser apagado ao limpar dados do navegador. Faça backup em **Configurações → Exportar JSON** com frequência. A importação substitui o estado atual após confirmação; a restauração também apaga dados. Se a gravação falhar (por exemplo, por falta de espaço), o sistema mostra aviso.

Dependências visuais por CDN: **Lucide Icons** e **Chart.js**. Para uso integralmente offline, baixe versões locais desses arquivos e ajuste as tags `<script>` no `index.html`.

## 6. Estruturas importantes

- `settings`: preferências do usuário e referência da escala.
- `tasks`, `studies`, `gym`, `meals`, `routine`, `goals`: listas de registros editáveis com `id` permanente.
- `logs`: objeto indexado por chave de atividade, data e status de ocorrência; check-ins de metas usam `goal:id:data`.
- `occurs()` em `schedule.js`: decide se um item aparece em uma determinada data.
- `monthGrid()` em `calendar.js`: retorna células vazias anteriores ao primeiro dia e exatamente o número de dias do mês.
- `validate()` em `storage.js`: valida a estrutura geral do backup antes de importar.

Para executar os testes automatizados da escala, limites e calendário, instale Node.js e rode `npm test` na pasta do projeto. Não é necessário executar `npm install`.

## 7. Checklist manual de aceitação

1. Criar compromisso, mudar status no dashboard, atualizar a página e confirmar persistência.
2. Criar compromisso recorrente e marcar somente um dia como concluído, verificando os demais.
3. Ajustar referência da escala e verificar dias alternados, inclusive em 2035.
4. Conferir fevereiro de **2028** e de **2032**, com 29 dias, e fevereiro de **2027**, com 28.
5. Navegar de dezembro de 2035 e tentar avançar, e de janeiro de 2027 e tentar voltar.
6. Editar/remover modelos de estudos, refeições, academia e rotina.
7. Criar meta, fazer check-in, exportar JSON, restaurar e importar backup.
8. Conferir aparência em 320px, 768px e desktop; testar tema claro e escuro.
9. Conferir relatórios depois de registrar atividades reais.
10. Abrir DevTools para monitorar eventuais erros ou bloqueios de CDN.

## 8. Limites claros

O histórico de horas de estudo é calculado pela duração **planejada** das sessões concluídas, não pelo cronômetro. Academia registra execução com base em padrões semanais; não há integração com relógios esportivos. Os relatórios não usam dados de exemplo fictícios. A interface é um projeto funcional de frontend estático, mas antes de uso crítico recomendamos testar no seu navegador e manter backups. Não há garantia de notificações em segundo plano.
