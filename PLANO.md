# Workspace Fiscal v4.5.0

- [x] 1. Busca global — Home.tsx. Abrir os resultados em camada elevada com rolagem própria. Os cards não mudam de posição.
- [x] 2. Configurações — BuscadorSettingsTab.tsx. Retirar os dois cartões de ambiente e preservar as configurações de consulta.
- [x] 3. Novidades — WhatsNewModal.tsx. Aplicar BrandLogo oficial no cabeçalho e preservar o alinhamento.
- [x] 4. Empresas e pastas — schema, migração, rotas de pastas, store, MainLayout e árvore do NF View. Persistir o vínculo da raiz e a decisão de ignorar. Filtrar pela empresa ativa, oferecer transferência da árvore e detectar similaridade na entrada do módulo. Validar pastas legadas e a troca de empresa.
- [x] 5. IBS/CBS/IS — DanfeTaxTotals.tsx e DadosTaxesSection.tsx. Confirmar presença no visualizador e na auditoria para dispensar a implementação.
- [x] 6. Impressão e PDF — documents.routes.ts, MainLayout.tsx e visualizadores fiscais. Reutilizar o renderizador do NF View e aplicar os temas à barra de impressão. Verificar navegação e layout impresso.
- [x] 7. Atualizações — electron/main.ts e useAutoUpdate.ts. Primeira verificação após 10 s, recorrência de 30 min e descarte de timers.
- [x] 8. Buscador NF — BuscadorApp.tsx e CompanySidebar.tsx. Mostrar só a empresa ativa com ações rápidas ou orientar a seleção.
- [x] Tipagem, build e suíte completa validados: 666 testes passaram e 1 foi ignorado. A busca e a geração de PDF nos dois temas foram verificadas no Electron.

IBS, CBS e IS confirmados no DANFE e na Auditoria Tributária. Tarefa 5 dispensada conforme solicitado.
