# Workspace Fiscal v4.5.1 — Plano de correção e progresso

> **Status:** Planejamento concluído — nenhuma alteração de código realizada.
> **Data:** 28/12/2026
> **Base:** `origin/main` (commit `95b8b97`)
> **Versão alvo:** `4.5.1`
> **Escopo:** 4 pedidos (Prints 1–4) + preparação da versão 4.5.1.
> **Observação:** as decisões abaixo foram confirmadas pelo usuário antes da criação deste plano. A implementação só deve começar após nova autorização explícita.

---

## 1. Checklist de progresso

- [ ] **1. NF View — campo de busca "saltado pra fora" (Print 1).** Ajuste pontual no input do NF View para remover o contorno verde interno que transborda o campo.
- [ ] **2. Depreciação — consulta de valor do bem por data (Print 2).** No modal de histórico do bem, incluir campo fixo de data no topo, cálculo proporcional por dia, painel completo de resultado e destaque da linha correspondente no cronograma.
- [ ] **3. Depreciação — remover tela "Empresas" (Print 3).** Remover a aba, o componente `CompaniesTab` e o estado/rota associados; o estado vazio sem empresa passa a abrir o cadastro global.
- [ ] **4. GlobalHeader — cadastro e gestão de empresas (Print 4).** Botão só com ícone ao lado do seletor de empresa para cadastrar; ícones de editar/excluir em cada empresa no dropdown; modal com campos atuais da Depreciação; nova empresa selecionada automaticamente.
- [ ] **5. Release 4.5.1.** Atualizar versão em `package.json`, `package-lock.json`, README, health/update, Novidades (`whatsNewData`) e testes correspondentes.
- [ ] **6. Validação completa.** `npm run lint`, `npm test`, `npm run build` e validação visual/manual em Light e Dark Theme.
- [ ] **7. Finalização.** Remover este plano temporário após a validação, seguindo a convenção da v4.5.0.

---

## 2. Decisões aprovadas pelo usuário

| Tema | Decisão |
| --- | --- |
| Campo de busca do NF View | Correção **pontual no NF View**, sem alterar as regras globais de foco/inputs dos demais módulos. |
| Consulta por data — regra | **Proporcional por dia** (não apenas pela competência mensal). |
| Consulta por data — convenção de dias | **Dia civil / dias do mês**, incluindo o dia selecionado. Ex.: mês de 30 dias, dia 15 → `15/30` (50%). No mês de aquisição com regra `PROPORTIONAL`, os dias contam a partir da data de aquisição (inclusive). |
| Consulta por data — escopo | **Simulatória/informativa.** O fluxo real de "Dar Baixa", o cronograma mensal e a exportação CSV continuam com a regra atual por competência inclusive. |
| Consulta por data — valores | **Painel completo:** valor de aquisição, depreciação da competência (proporcional + mês cheio como apoio), depreciação acumulada, valor contábil do bem na data e valor a baixar se vendido/baixado na data (= valor contábil líquido). |
| Consulta por data — interface | **Campo de data fixo no topo do modal + destaque da linha** correspondente no cronograma. |
| Consulta por data — casos limite | **Validar intervalo:** mínimo = data de aquisição; máximo = última competência do cronograma (para bem ativo) ou data da baixa registrada (para bem `DISPOSED`). Fora do intervalo: aviso inline. |
| Tela "Empresas" da Depreciação | **Remover** a tela/aba; editar e excluir empresas passam para o seletor global. |
| Local do cadastro de empresa | **GlobalHeader**, como **botão só com ícone** ao lado do seletor de empresa (disponível em NF View, Depreciação e Buscador). |
| Ações no seletor global | **Cadastrar, editar e excluir.** Editar/excluir com ícones em cada item do dropdown; exclusão com `ConfirmModal` próprio do app. |
| Campos do modal de empresa | **Campos atuais da Depreciação:** Razão social, CNPJ, UF e Cidade (validação de CNPJ existente). |
| Após cadastrar empresa | **Selecionar automaticamente** a nova empresa como ativa (comportamento atual do `createCompany` da Depreciação). |

---

## 3. Pedido 1 — NF View: corrigir campo de busca (Print 1)

### 3.1 Estado atual

- O campo de busca do NF View fica em `src/web/layouts/components/MainHeader.tsx` (sub-toolbar do NF View).
- O container externo tem foco visual próprio: `focus-within:border-emerald-500/70 focus-within:ring-2 focus-within:ring-emerald-500/15`.
- O `<input>` interno usa `bg-transparent` e `focus:outline-none`, mas as regras não-layeradas de `src/web/index.css` têm precedência sobre utilities do Tailwind v4:
  - `.theme-dark input, .theme-dark select, .theme-dark textarea, .theme-light input, ...` (linhas ~404–413) aplicam `border-color: var(--border-default); background: var(--surface-input); color: var(--text-primary)` a todo input, sobrescrevendo `bg-transparent`.
  - `:where(button, a, input, select, textarea, [role='button'], [tabindex]):focus-visible` (linhas ~442–445) aplica `outline: 2px solid var(--primary); outline-offset: 2px`, sobrescrevendo o `focus:outline-none` do input interno.
- Como o input interno ocupa `h-full` do container de 32px, o contorno verde de 2px com offset de 2px "salta" para fora do campo arredondado — exatamente o que aparece no Print 1.

### 3.2 Alterações planejadas

1. **`src/web/layouts/components/MainHeader.tsx`:**
   - Adicionar uma classe dedicada (ex.: `pd-search-input`) a **todos os inputs de texto visíveis** da barra de busca do NF View:
     - modo `date` (input de texto da data);
     - modo `value` (input de valor);
     - modo padrão (`all`, `number`, `issuer`).
   - Manter os atributos e comportamentos atuais de busca, atalhos (`Ctrl K`, `/`), botão limpar (`X`) e `kbd` hints.
   - O input `type="date"` oculto (`sr-only`) não precisa mudar.

2. **`src/web/index.css`:**
   - Adicionar regras **escopadas** à classe `pd-search-input`, posicionadas após as regras globais atuais, com especificidade suficiente para vencer sem `!important`:
     - `.theme-dark .pd-search-input, .theme-light .pd-search-input { background: transparent; border-color: transparent; box-shadow: none; }`
     - `.theme-dark .pd-search-input:focus-visible, .theme-light .pd-search-input:focus-visible { outline: none; outline-offset: 0; }`
   - Não alterar as regras globais de `input`/`:focus-visible` (a decisão aprovada foi correção pontual no NF View).
   - Preservar o foco visual do container externo (`focus-within`), que passa a ser o único anel de foco do campo.

### 3.3 Arquivos afetados

- `src/web/layouts/components/MainHeader.tsx`
- `src/web/index.css`

### 3.4 Validação e critérios de aceite

- O input interno não exibe mais contorno/retângulo verde sobreposto ao container, em Light e Dark Theme.
- O anel de foco aparece apenas no container arredondado externo.
- Testar todos os modos de busca: Todos, Nº da Nota, Tipo de Documento, Fornecedor/Emitente, Data de Emissão e Valor da Nota.
- Testar foco por teclado (`Tab`), atalhos (`Ctrl+K`, `/`), clique, preenchimento, limpeza e placeholder longo em largura reduzida.
- Nenhum outro módulo deve ter foco/inputs alterados.
- Rodar `npm run lint`, `npm test` e `npm run build`.

---

## 4. Pedido 2 — Depreciação: consultar valor do bem em uma data (Print 2)

### 4.1 Estado atual

- O modal de histórico do bem é `src/web/features/depreciation/components/modals/AssetHistoryModal.tsx`.
- Hoje ele exibe:
  - cabeçalho com descrição, NF, fornecedor e data de aquisição;
  - 4 cards de resumo: Valor aquisição, Depreciado, Valor atual e Término previsto;
  - tabela com cronograma mensal: Mês, Depreciação, Acumulado, Valor atual e Status;
  - rodapé com legenda (`*` proporcional ao 1º mês e `†` residual final).
- Os dados vêm de `GET /api/depreciation/asset/:id/history` → `depreciationService.getAssetHistory` → `calculateAssetHistory` (`src/api/services/depreciation/depreciation-monthly.service.ts`), que retorna `asset`, `schedule` e `summary`.
- O cronograma mensal é gerado por `generateSchedule` em `src/core/depreciation/calculate.ts`, em centavos, respeitando a regra da empresa (`PROPORTIONAL`, `MONTH_OF_ACQUISITION` ou `NEXT_MONTH`).
- Para bens `DISPOSED`, o backend trunca o cronograma na competência da baixa (`getDisposedCompetence`).
- O fluxo real de baixa (`DisposeModal.tsx`) informa: "Depreciação será calculada até esta competência (inclusive)." — essa regra **não será alterada**.

### 4.2 Experiência definida

- **Campo fixo no topo do modal**, entre os 4 cards de resumo e a tabela do cronograma:
  - rótulo "Consultar valor em";
  - `<input type="date">` com `min` = data de aquisição e `max`:
    - bem `ACTIVE`: último dia da última competência do cronograma;
    - bem `DISPOSED`: data da baixa (`disposedAt`, dia exato).
  - botão de limpar (`X`) quando houver data selecionada.
- **Estado inicial (sem data):** o modal mantém exatamente o visual atual (cards + tabela).
- **Com data válida selecionada:** exibir um **painel de resultado** entre a barra de data e a tabela, com os seguintes indicadores:
  1. **Valor de aquisição** — valor original do bem.
  2. **Depreciação da competência** — destaque para a fração proporcional acumulada até o dia selecionado; subtítulo/apoio com o **valor cheio do mês** (`Mês cheio: R$ X`).
  3. **Depreciação acumulada até a data** — soma das competências anteriores + fração proporcional da competência da data.
  4. **Valor do bem na data** — valor contábil líquido = aquisição − depreciação acumulada.
  5. **Valor a baixar se vendido/baixado na data** — igual ao valor contábil líquido na data (explicitamente rotulado para o cenário de baixa/venda).
- **Destaque no cronograma:** a linha da competência da data selecionada recebe destaque visual (ex.: borda/fundo esmeralda compatível com o tema) e é rolada para dentro da visão (`scrollIntoView({ block: 'nearest' })`).
- **Caso especial sem linha na competência:** quando a regra é `NEXT_MONTH` e a data está no mês de aquisição (ainda sem depreciação), exibir aviso inline: "Sem depreciação nesta competência — início em MM/AAAA", mantendo o resultado com acumulado 0 e valor do bem = valor de aquisição.
- **Mensagens de validação inline (sem `alert`/diálogo nativo):**
  - data anterior à aquisição: "Data anterior à aquisição (dd/mm/aaaa).";
  - bem ativo após o fim do cronograma: "Data posterior ao fim do cronograma (MM/AAAA).";
  - bem baixado após a data da baixa: "Data posterior à baixa registrada (dd/mm/aaaa).".
- Interface responsiva e acessível: rótulo associado ao input, área de resultado com `aria-live="polite"`, foco visível, contraste adequado em Light e Dark Theme, sem emojis.

### 4.3 Regra de cálculo aprovada (proporcional por dia)

Criar função pura, testável, sem efeitos colaterais, recebendo a data selecionada, a data de aquisição, o valor de aquisição em centavos e o cronograma (`schedule`) já carregado pelo modal.

**Convenção:** dia civil / dias do mês, incluindo o dia selecionado. No mês de aquisição com regra `PROPORTIONAL`, os dias contam a partir da data de aquisição (inclusive). A consulta é simulatória e **não** altera o cálculo mensal, a baixa real nem a exportação.

```
Entrada: selectedDate (YYYY-MM-DD), acquisitionDate, acquisitionValue (centavos), schedule[]

1. Converter a data selecionada para (ano, mês, dia) no calendário local, sem deslocamento de UTC.
2. Validar intervalo:
   - selectedDate < acquisitionDate => resultado inválido (before_acquisition)
   - bem DISPOSED e selectedDate > data da baixa => resultado inválido (after_disposal)
   - bem ACTIVE e competência da data > última competência do cronograma => inválido (after_schedule)
3. competência C = "YYYY-MM" da data selecionada; dia d; diasNoMes = último dia do mês C.
4. acumuladoAnterior = accumulatedValue da última linha com competência < C (0 se não existir).
5. linha = linha do cronograma com competência === C.
   - Se não existir linha (ex.: mês de aquisição com NEXT_MONTH):
     accruedMonth = 0; monthFull = 0; semLinhaNaCompetencia = true.
   - Se existir linha:
     monthFull = linha.depreciationValue
     se linha.isFirstProportional:
       acqDay = dia da acquisitionDate
       totalDays = diasNoMes - acqDay + 1
       elapsedDays = clamp(d - acqDay + 1, 0, totalDays)
       fraction = elapsedDays / totalDays
     senão:
       fraction = clamp(d / diasNoMes, 0, 1)
     se fraction === 1:
       accruedMonth = linha.depreciationValue
     senão:
       accruedMonth = Math.round(linha.depreciationValue * fraction)
6. accumulated = min(acquisitionValue, acumuladoAnterior + accruedMonth)
7. currentValue = acquisitionValue - accumulated
8. writeOffValue = currentValue
```

**Regras e garantias:**
- Todos os valores monetários permanecem em centavos inteiros; arredondamento com `Math.round`, igual ao motor atual.
- No último dia de qualquer competência, o resultado deve coincidir exatamente com `accumulatedValue` e `currentValue` da linha do cronograma (fração 100%).
- No mês de aquisição com `PROPORTIONAL`, `linha.depreciationValue` já é o valor proporcional aos dias restantes do mês; a razão `elapsedDays / totalDays` distribui esse valor diariamente e fecha 100% no último dia do mês.
- Em `MONTH_OF_ACQUISITION` e `NEXT_MONTH`, a regra define a competência inicial; dentro da competência selecionada a fração diária é `d / diasNoMes`.
- A linha residual final (`isLastResidual`) usa seu próprio `depreciationValue` como base da fração diária, garantindo que o último dia zere o valor remanescente.
- Para bem `DISPOSED`, o cronograma já vem truncado na competência da baixa e a data máxima permitida é a própria data da baixa.
- O fluxo real de baixa/venda (`DisposeModal` e endpoints) **não será alterado**.

### 4.4 Arquitetura e arquivos

- **Novo:** `src/core/depreciation/value-at-date.ts`
  - Tipos e função pura de resolução (ex.: `resolveAssetValueAtDate`), reutilizando os tipos de `DepreciationMonth`/`DepreciationRule` de `calculate.ts`.
- **Novo:** `src/core/depreciation/value-at-date.test.ts`
  - Testes unitários da função pura.
- **Novo componente de UI:** `src/web/features/depreciation/components/modals/AssetHistoryDateQuery.tsx`
  - Barra fixa de data + painel de resultado + mensagens de validação.
  - Props: `isLight`, `asset`, `schedule`, `summary`, `selectedDate`, `onSelectedDateChange` ou estado interno encapsulado, com callback da competência selecionada para o destaque da linha.
- **Alterar:** `src/web/features/depreciation/components/modals/AssetHistoryModal.tsx`
  - Inserir o componente de consulta entre os cards de resumo e a tabela.
  - Gerenciar estado da data selecionada, limpar ao trocar de bem/fechar e destacar/rolar a linha da competência.
  - Manter o layout atual, Light/Dark Theme e classes existentes do modal.
- **Possível apoio:** `src/web/features/depreciation/utils/formatters.ts` para parsing/formatação de data se necessário, sem duplicar helpers.

### 4.5 Testes e critérios de aceite

**Testes unitários obrigatórios da função pura:**
- Data no último dia do mês → `accumulated` e `currentValue` iguais aos da linha do cronograma, para `PROPORTIONAL`, `MONTH_OF_ACQUISITION` e `NEXT_MONTH`.
- Meio do mês → fração linear correta (ex.: 15/30 = 50%, 15/31, 15/28, fevereiro bissexto 15/29).
- Mês de aquisição com `PROPORTIONAL`: dia da aquisição, meio do mês e último dia (último dia igual ao valor da primeira linha do cronograma).
- Mês de aquisição com `NEXT_MONTH`: sem linha na competência → acumulado 0, valor = aquisição, aviso de sem depreciação.
- Última linha residual: fração diária e fechamento em zero no último dia.
- Datas inválidas: antes da aquisição, após o fim do cronograma e após a baixa de um bem `DISPOSED`.
- Arredondamento em centavos e limites 0/1 da fração.

**Validação manual:**
- Abrir o modal de histórico de um bem ativo e conferir que, no último dia de um mês, os valores batem com a linha correspondente da tabela.
- Selecionar datas no início, meio e fim do mês, no mês de aquisição e em competências futuras dentro do cronograma.
- Conferir o painel completo (5 indicadores), o subtítulo do mês cheio e o destaque/rolagem da linha.
- Testar um bem baixado: data máxima = data da baixa e mensagem ao tentar ultrapassar.
- Testar Light e Dark Theme, teclado e leitor/aria-live.
- Confirmar que "Dar Baixa", o cronograma e a exportação CSV permanecem inalterados.
- `npm run lint`, `npm test`, `npm run build`.

---

## 5. Pedido 3 — Depreciação: remover a tela "Empresas" (Print 3)

### 5.1 Estado atual

- `src/web/features/depreciation/components/navigation/DepreciationSidebar.tsx` define `DepreciationTab = 'dashboard' | 'assets' | 'companies' | 'categories'` e renderiza o item "Empresas".
- `src/web/features/depreciation/DepreciationApp.tsx` renderiza `CompaniesTab` quando `tab === 'companies'`, mantém `showCompanyModal`/`editingCompany` e um estado vazio com botão "Nova empresa" que faz `setTab('companies')`.
- `src/web/features/depreciation/components/tabs/CompaniesTab.tsx` é a tela removida.
- `src/web/features/depreciation/components/modals/DepreciationModals.tsx` orquestra o `CompanyModal` da Depreciação atualmente.
- `src/web/features/depreciation/components/index.ts` exporta `CompaniesTab`.
- `src/web/features/depreciation/components/navigation/navigation.test.ts` valida os 4 tabs atuais.

### 5.2 Alterações planejadas

1. **`DepreciationSidebar.tsx`:**
   - Alterar `DepreciationTab` para `'dashboard' | 'assets' | 'categories'`.
   - Remover o item `{ id: 'companies', label: 'Empresas', icon: Building2 }`.
   - Remover import não utilizado de `Building2`.

2. **`DepreciationApp.tsx`:**
   - Remover import/render de `CompaniesTab` e a condição `tab !== 'companies'` do estado vazio.
   - O estado vazio "Nenhuma empresa cadastrada" deve ser exibido normalmente para qualquer aba restante quando não houver empresa selecionada; o botão "Nova empresa" deve abrir o cadastro global de empresa (ação do store/orquestrador descrito no Pedido 4), e não trocar de aba.
   - Remover estado local de modal de empresa (`showCompanyModal`, `editingCompany`) e props correspondentes de `DepreciationModals` (o modal passa a ser orquestrado globalmente pelo `GlobalHeader`, mantendo o `CompanyModal` existente).
   - Manter `FolderCompanyWorkflow` e o uso existente de `CompanyModal` no fluxo de pastas sem alterações.

3. **`DepreciationModals.tsx`:**
   - Remover props e bloco `showCompanyModal`/`editingCompany`/`CompanyModal` da orquestração local, além das props `updateCompany`/`createCompany` se não forem mais usadas ali.
   - Ajustar o tipo de `confirmDelete` se a exclusão de empresa deixar de ser tratada nesse componente (exclusão de empresa passa para o `ConfirmModal` global).

4. **`src/web/features/depreciation/components/tabs/CompaniesTab.tsx`:**
   - Excluir o componente.

5. **`src/web/features/depreciation/components/index.ts`:**
   - Remover `export * from './tabs/CompaniesTab'`.

6. **`navigation.test.ts`:**
   - Atualizar o teste para 3 abas primárias (`dashboard`, `assets`, `categories`), garantindo que `companies` não faz mais parte da navegação.

### 5.3 Critérios de aceite

- A barra lateral da Depreciação exibe apenas Início, Bens e Categorias.
- Nenhuma rota/renderização/importação restante de `CompaniesTab` ou da aba `companies`.
- Sem empresa cadastrada, o estado vazio aparece e "Nova empresa" abre o modal de cadastro global.
- Cadastro/edição/exclusão de empresas continuam funcionando pelo seletor global (Pedido 4).
- `npm run lint`, `npm test`, `npm run build` sem erros.

---

## 6. Pedido 4 — GlobalHeader: cadastrar e gerenciar empresas (Print 4)

### 6.1 Estado atual

- `src/web/components/GlobalHeader.tsx` é compartilhado por NF View (`MainHeader`), Depreciação (`DepreciationTopBar`) e Buscador (`AppHeader`).
- Hoje o header exibe o seletor de empresa ativa com dropdown listando empresas e selecionando via `onSelectCompany`; não há cadastro/edição/exclusão no header.
- O modal de empresa da Depreciação (`src/web/features/depreciation/components/modals/CompanyModal.tsx`) já contém os campos e validações necessários: Razão social, CNPJ (máscara/validação), UF e Cidade.
- O store `src/web/stores/depreciation.store.ts` já concentra o cadastro compartilhado (`companies`, `selectedCompanyId`, `fetchCompanies`, `selectCompany`, `createCompany`, `updateCompany`, `deleteCompany`) e a tabela `companies` é compartilhada entre os módulos.
- A sincronização entre módulos usa o evento `wsf:companies-updated` (ouvido por `MainLayout`, `DepreciationApp` e `BuscadorApp`) e `syncBuscadorActiveFromGlobalCompany` para refletir a empresa ativa no Buscador.
- `CompanyModal` já dispara `wsf:companies-updated`, e `createCompany` do store já seleciona automaticamente a empresa criada.

### 6.2 Alterações planejadas

#### A. Botão só com ícone no GlobalHeader

- Adicionar, **imediatamente à direita do seletor de empresa** (zona esquerda do header), um botão quadrado `h-8 w-8` com apenas ícone (sem texto), seguindo o padrão visual dos botões de ícone do header (ex.: `rounded-lg border border-[var(--border-default)] ...`).
- Ícone sugerido: `Plus` do `lucide-react` (ou composição equivalente de ícone de empresa + adição, mantendo apenas ícone). `title="Cadastrar empresa"` e `aria-label="Cadastrar empresa"`.
- Deve estar disponível em todos os módulos (NF View, Depreciação e Buscador), pois o `GlobalHeader` é compartilhado.
- Clique abre o modal de cadastro em modo criação e fecha o dropdown de empresas caso esteja aberto.

#### B. Dropdown de empresas com editar/excluir

- Reestruturar cada item do dropdown para **evitar botão dentro de botão** (HTML/acessibilidade):
  - linha/container do item;
  - botão principal de seleção (nome + CNPJ formatado + check da empresa ativa);
  - à direita, dois botões de ícone separados: `Pencil` (título/aria-label "Editar empresa") e `Trash2` (título/aria-label "Excluir empresa"), com `stopPropagation` para não selecionar a empresa ao clicar nas ações.
- Ações:
  - Editar → abre `CompanyModal` em modo edição com os dados da empresa.
  - Excluir → abre `ConfirmModal` próprio do app (nunca `confirm()` nativo), variante danger, com o nome da empresa e aviso de que empresas com bens/categorias vinculados podem ter esses registros removidos em cascata (conforme `onDelete: 'cascade'` do schema). Confirmar executa a exclusão; cancelar fecha sem alterar.
- Fechar o dropdown ao abrir qualquer modal.
- Manter o item "Nenhuma empresa cadastrada" no dropdown quando a lista estiver vazia (com o botão de cadastro ao lado disponível).

#### C. Modal de cadastro/edição

- Reutilizar `CompanyModal` (campos atuais da Depreciação: Razão social, CNPJ, UF, Cidade; manter validação existente; sem novos campos como pasta de documentos ou regra de depreciação visível).
- Salvar:
  - criação: `createCompany(data)` do store; a empresa criada deve ser selecionada automaticamente (comportamento já existente no store), refletida no seletor e sincronizada com o Buscador via `syncBuscadorActiveFromGlobalCompany(created)`;
  - edição: `updateCompany(id, data)`;
  - disparar `wsf:companies-updated` após sucesso para atualizar `MainLayout`, `DepreciationApp` e `BuscadorApp`;
  - sucesso: fechar modal e exibir `toast.success(...)`;
  - falha: manter modal aberto e exibir feedback de erro contextualizado (`toast.error(...)` ou erro inline), sem `alert()`.

#### D. Arquitetura de orquestração

- Estender `useDepreciationStore` com estado transitório de UI para o gerenciamento de empresas:
  - `companyModal: { mode: 'create' | 'edit'; company: Company | null } | null` (ou equivalente);
  - `companyToDelete: Company | null`;
  - ações: `openCreateCompanyModal()`, `openEditCompanyModal(company)`, `closeCompanyModal()`, `requestDeleteCompany(company)`, `cancelDeleteCompany()`.
- Criar um componente compartilhado de orquestração (ex.: `src/web/components/company-management/CompanyManagementModals.tsx`) que:
  - consome o store;
  - renderiza `CompanyModal` e `ConfirmModal`;
  - executa os fluxos de salvar/excluir, toasts, evento `wsf:companies-updated` e sincronização da empresa ativa com o Buscador;
  - é renderizado dentro do `GlobalHeader` (presente em todos os módulos) ou em ponto único equivalente.
- O `GlobalHeader` passa a chamar `openCreateCompanyModal()` no botão de ícone e `openEditCompanyModal`/`requestDeleteCompany` no dropdown; o estado vazio da Depreciação (Pedido 3) usa a mesma ação `openCreateCompanyModal()`.
- Garantir que, ao excluir a empresa ativa, o store selecione a próxima empresa disponível (ou `null` se não houver), atualize a seleção/localStorage e sincronize o Buscador; ao editar, a seleção atual é preservada.
- Não remover nem alterar o gerenciamento de empresas existente no Buscador NF (sidebar) fora do escopo; apenas manter a sincronização pelos eventos já existentes.

### 6.3 Arquivos afetados

- `src/web/components/GlobalHeader.tsx`
- **Novo:** `src/web/components/company-management/CompanyManagementModals.tsx` (ou nome equivalente no mesmo diretório)
- `src/web/stores/depreciation.store.ts`
- `src/web/features/depreciation/DepreciationApp.tsx` (estado vazio e remoção do modal local)
- `src/web/features/depreciation/components/modals/DepreciationModals.tsx`
- `src/web/features/depreciation/components/modals/CompanyModal.tsx` (reaproveitado; ajustar apenas tratamento de erro se necessário)
- `src/web/features/depreciation/components/modals/CompanyModal.test.ts` (manter/ajustar se o modal for movido ou alterado)
- Testes de UI/estado adicionais, se viável no padrão atual do repositório (ex.: smoke tests de `GlobalHeader`/store).

### 6.4 Critérios de aceite

- Botão só com ícone visível ao lado do seletor de empresa no cabeçalho global, com tooltip e `aria-label`.
- Cadastro abre modal com campos atuais da Depreciação; ao salvar, a nova empresa aparece no seletor e já fica ativa em todos os módulos, com toast de sucesso.
- Ícones de editar/excluir aparecem em cada item do dropdown; editar atualiza os dados em todos os módulos; excluir exige confirmação no `ConfirmModal` próprio, mostra aviso de cascata e atualiza a seleção para a próxima empresa ou estado vazio.
- Dropdown sem botões aninhados e operável por teclado; Escape fecha; clique fora fecha.
- Nenhum `alert`/`confirm`/`prompt` nativo; nenhum emoji.
- Light e Dark Theme preservados; layout do header sem quebrar responsividade/truncamento do nome da empresa.
- `npm run lint`, `npm test`, `npm run build` sem erros.

---

## 7. Pedido 5 — Preparação da versão 4.5.1

- `package.json`: `"version": "4.5.1"`.
- `package-lock.json`: atualizar `"version"` do topo e `packages[""].version` para `"4.5.1"`.
- `README.md`:
  - atualizar `Versão: **4.5.1**`;
  - adicionar `### Versão 4.5.1 (Atual)` com os bullets das correções desta versão;
  - rebaixar o título `### Versão 4.5.0 (Atual)` para `### Versão 4.5.0`.
- `src/api/app.ts`: health `version: '4.5.1'`.
- `src/api/services/update.service.ts`: `currentVersion = '4.5.1'` e fallback do catch para `'4.5.1'`.
- `src/web/components/whats-new/whatsNewData.ts`:
  - adicionar `'4.5.1'` ao tipo `AppVersion`;
  - `CURRENT_APP_VERSION = '4.5.1'`;
  - adicionar seção `4.5.1` como atual (`isCurrent: true`, label `v4.5.1 (Atual)`, subtítulo `Lançamento mais recente`) com exatamente 3 cards (exigência dos testes atuais), usando ícones `lucide-react` e classes compatíveis com o teste (`bg-(purple|blue|emerald)-500/10`, `hover:border-(purple|blue|emerald)-300`, `text-(purple|blue|emerald)`), cobrindo:
    1. Campo de busca do NF View + correção visual;
    2. Consulta de valor por data no histórico de bens;
    3. Gestão de empresas no cabeçalho global (e remoção da tela Empresas da Depreciação).
  - marcar `4.5.0` como não atual e retirar "(Atual)" do label.
- `src/web/components/whats-new/whatsNewData.test.ts`: atualizar lista esperada de versões (incluindo `4.5.1` no topo), versão atual, label e validações de cards.
- Não gerar instalador, tag ou GitHub Release sem autorização explícita posterior (conforme padrão Café).

---

## 8. Ordem de implementação sugerida

1. Pedido 1 (ajuste pontual do campo de busca do NF View).
2. Pedido 3 (remover tela/aba Empresas da Depreciação).
3. Pedido 4 (botão e gestão de empresas no GlobalHeader + store/orquestrador).
4. Pedido 2 (função pura proporcional por dia + testes + UI no `AssetHistoryModal`).
5. Pedido 5 (preparação da versão 4.5.1 e testes).
6. Validação completa (`lint`, `test`, `build`, checklist manual Light/Dark, acessibilidade e regressões).

---

## 9. Riscos e mitigação

| Risco | Mitigação |
| --- | --- |
| Regras globais de CSS em `index.css` continuarem vencendo o ajuste pontual do NF View | Usar classe dedicada com especificidade maior que `.theme-dark input` e `:where(...):focus-visible`, validar nos 6 modos de busca e nos dois temas. |
| Divergência entre cálculo diário simulado e cronograma mensal/baixa real | Documentar que a consulta é simulatória; testes garantem que no último dia do mês os valores batem exatamente com a linha do cronograma; não alterar `generateSchedule`/baixa/exportação. |
| Exclusão de empresa remover bens/categorias em cascata | `ConfirmModal` com descrição explícita do impacto e confirmação obrigatória; manter comportamento já existente do banco, sem exclusão silenciosa. |
| Dessincronização entre store unificado, NF View e Buscador | Disparar `wsf:companies-updated` em create/update/delete e usar `syncBuscadorActiveFromGlobalCompany`; validar troca/criação/exclusão nos três módulos. |
| Botões aninhados no dropdown ao adicionar editar/excluir | Reestruturar o item em container com botão de seleção separado dos botões de ação; testar teclado e foco. |
| Estados vazios/regressões após remover a aba Empresas | Ajustar `DepreciationApp`, `DepreciationModals`, exports e testes; validar cadastro pelo header sem empresa selecionada. |

---

## 10. Fora de escopo (não fazer nesta versão)

- Alterar o cálculo real de baixa/venda, o cronograma mensal, os endpoints de depreciação ou a exportação CSV.
- Alterar as regras globais de foco/input de outros módulos.
- Remover ou redesenhar o gerenciamento de empresas já existente no Buscador NF.
- Adicionar novos campos ao cadastro de empresa (pasta de documentos, regra de depreciação visível etc.).
- Gerar instaladores, criar tag ou publicar GitHub Release sem autorização explícita.
- Alterar código do projeto antes da autorização de implementação.

---

## 11. Validação final (ao concluir a implementação)

- `npm run lint` (tsc web + electron).
- `npm test` (Vitest, incluindo novos testes da consulta por data e testes atualizados de navegação/novidades).
- `npm run build`.
- Checklist manual:
  - Print 1: foco do campo de busca do NF View sem contorno interno saltando para fora, em Light/Dark.
  - Print 2: consulta por data no modal de histórico, cálculo diário proporcional, painel completo, destaque/rolagem da linha, validações de intervalo e bem baixado.
  - Print 3: aba/tela Empresas removida da Depreciação e estado vazio direcionando ao cadastro.
  - Print 4: botão de ícone no header, dropdown com editar/excluir, modal de cadastro/edição, exclusão com `ConfirmModal`, seleção automática e sincronização entre módulos.
  - Sem emojis, sem `alert`/`confirm`/`prompt` nativos, acessibilidade/foco/teclado e temas Light/Dark conferidos.
- Após validação: atualizar checkboxes deste arquivo, remover `PLANO.md` da árvore publicada (convenção da v4.5.0) e registrar o resultado no commit de release.
