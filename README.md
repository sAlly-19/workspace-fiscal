# Workspace Fiscal

Hub desktop corporativo para gestão, visualização, auditoria e impressão de documentos fiscais eletrônicos brasileiros e controle patrimonial com cálculo linear de depreciação de ativos imobilizados.

Repositório: [https://github.com/sAlly-19/workspace-fiscal](https://github.com/sAlly-19/workspace-fiscal)  
Versão: **4.5.1**

---

## 📌 Sumário

- [Visão Geral](#visão-geral)
- [Galeria de Telas](#galeria-de-telas)
- [Principais Módulos](#principais-módulos)
  - [1. Hub Principal Unificado](#1-hub-principal-unificado)
  - [2. NF View (Documentos Fiscais Eletrônicos)](#2-nf-view-documentos-fiscais-eletrônicos)
  - [3. Depreciação Fiscal & Ativo Imobilizado](#3-depreciação-fiscal--ativo-imobilizado)
  - [4. Buscador NF (Consulta e Distribuição SEFAZ)](#4-buscador-nf-consulta-e-distribuição-sefaz)
  - [5. Central de Configurações Modular](#5-central-de-configurações-modular)
  - [6. Sistema de Backup Estruturado e Restauração Segura (.wfb)](#6-sistema-de-backup-estruturado-e-restauração-segura-wfb)
  - [7. Sistema de Atualização Integrada](#7-sistema-de-atualização-integrada)
- [Formatos e Modelos Suportados](#formatos-e-modelos-suportados)
- [Arquitetura e Tecnologias](#arquitetura-e-tecnologias)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Instalação e Execução](#instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Instalação](#instalação)
  - [Modo de Desenvolvimento](#modo-de-desenvolvimento)
  - [Build e Empacotamento](#build-e-empacotamento)
  - [Testes Automatizados](#testes-automatizados)
  - [Validação de Tipos](#validação-de-tipos)
- [Histórico de Versões e Novidades](#histórico-de-versões-e-novidades)
- [Segurança e Privacidade](#segurança-e-privacidade)
- [Licença e Autoria](#licença-e-autoria)

---

## Visão Geral

O **Workspace Fiscal** é uma aplicação desktop corporativa de alta performance construída para escritórios de contabilidade, setores fiscais e departamentos financeiros. A solução unifica a leitura e organização de arquivos fiscais XML, um motor contábil para controle de quotas de depreciação do ativo permanente, e a consulta e sincronização automatizada de NF-e e CT-e diretamente com a SEFAZ Nacional via certificados digitais ICP-Brasil (A1), funcionando com banco de dados local SQLite de alta velocidade.

---

## Galeria de Telas

### Hub Principal do Sistema
Acesso centralizado aos módulos do sistema, contadores em tempo real de documentos e ativos patrimoniais, e atalhos rápidos.

Capturas do Workspace Fiscal 4.0.0 com notas fiscais e movimentações demonstrativas.

![Hub Principal](docs/screenshots/01-hub-principal.png)

---

### NF View — Gestão de Documentos Fiscais & Visualização DANFE
Árvore de pastas do workspace, busca instantânea, badges por modelo fiscal (NF-e, NFC-e, CT-e, NFS-e) e visualização fiel aos padrões SEFAZ.

![NF View Documentos](docs/screenshots/02-nfview-documentos.png)

---

### NF View — Quadro Analítico de Dados da Nota
Detalhamento de dados cadastrais de emitente e destinatário, chave de acesso, duplicatas com vencimento e partição de tributos (ICMS, PIS, COFINS).

![Dados Analíticos da Nota](docs/screenshots/03-danfe-nfe.png)

---

### NF View — Visualização Oficial de NFS-e (DANFSE)
Layout padrão nacional/ABRASF para serviços tomados e prestados com discriminação e retenções na fonte (PIS, COFINS, INSS, IRRF, CSLL e ISS).

![DANFSE NFS-e](docs/screenshots/04-danfse-nfse.png)

---

### NF View — Visualização Oficial de CT-e (DACTE)
Layout rodoviário completo para conhecimentos de transporte de carga com dados do frete (peso, valor, pedágio, GRIS), motorista, placa e RNTRC.

![DACTE CT-e](docs/screenshots/05-dacte-cte.png)

---

### NF View — Visualizador Técnico de Código XML
Exibição do código-fonte XML original com destaque de sintaxe, formatação automática, identificação de tags e ações para cópia e download.

![Visualizador XML](docs/screenshots/06-visualizador-xml.png)

---

### Depreciação — Painel Geral de Ativos e Competência
Painel contábil com acompanhamento de bens cadastrados, depreciação do mês, valor contábil líquido acumulado e seletor rápido de competência.

![Painel de Depreciação](docs/screenshots/07-depreciacao-dashboard.png)

---

### Depreciação — Detalhamento do Bem e Cronograma Mensal
Quotas de depreciação calculadas mês a mês em centavos, ajuste proporcional (*pro-rata die*) no 1º mês, valor residual e status de lançamento.

![Cronograma de Depreciação](docs/screenshots/08-depreciacao-cronograma.png)

---

### Depreciação — Configurador Avançado de Layout de Colunas CSV
Personalização visual das colunas, delimitadores de campo (ponto e vírgula ou vírgula), formatos numéricos e máscaras de data para integração contábil.

![Configurador de Layout CSV](docs/screenshots/09-configurador-colunas-csv.png)

---

### Central de Configurações — Backup Estruturado e Restauração Segura (.wfb)
Seleção modular de dados para backup, inspeção prévia com contadores reais de notas e bens, e restauração atômica com backup prévio de segurança.

![Backup e Restauração](docs/screenshots/10-configuracoes-backup.png)

---

## Principais Módulos

### 1. Hub Principal Unificado
- Interface inicial com alternância ágil entre os 3 módulos: **NF View**, **Depreciação Fiscal** e **Buscador NF** (apresentados horizontalmente na tela de módulos).
- Contadores em tempo real da quantidade de documentos armazenados, pastas ativas, bens imobilizados e empresas cadastradas.
- Atalhos universais pelo teclado (`Ctrl+K` para busca e navegação global).

---

### 2. NF View (Documentos Fiscais Eletrônicos)
- **Visualizadores e Impressão Fiéis aos Padrões Oficiais:**
  - **DANFE (NF-e - Modelo 55):** Layout monocromático oficial SEFAZ com código de barras Code 128, chave de acesso de 44 dígitos, quadro de impostos (ICMS, IPI, PIS, COFINS, ST), transportadora, volumes, duplicatas/faturas e produtos com NCM, CFOP, CST e alíquotas.
  - **DANFE NFC-e (Modelo 65):** Layout de cupom fiscal para consumidor com detalhamento de itens e totais.
  - **DANFSE (NFS-e - Padrão Nacional / ABRASF):** Layout para prestação de serviços com destaque aos tributos retidos na fonte (PIS, COFINS, INSS, IRRF, CSLL, ISS Retido e Outras Retenções) e dados cadastrais das partes.
  - **DACTE (CT-e - Modelo 57):** Layout para transporte rodoviário de cargas contendo tomador, componentes tarifários do frete (Frete Peso, Frete Valor, Pedágio, GRIS), tributação do ICMS, características da carga, documentos originários vinculados e identificação do veículo/motorista.
- **Importação Flexível e em Lote:**
  - Importação de arquivos XML individuais via seleção ou arrastar e soltar (drag & drop).
  - Importação de diretórios completos com varredura recursiva de subpastas.
  - Descompactação automática de arquivos compactados em formato `.zip`.
- **Organização Hierárquica em Árvore (Workspaces):**
  - Criação, renomeação e exclusão de pastas estruturadas.
  - Movimentação de documentos individualmente ou em lote entre pastas.
  - Seleção múltipla para ações em massa (impressão unificada em A4, exportação ou exclusão).
- **Pesquisa e Filtros:**
  - Busca instantânea por número do documento, razão social, CNPJ/CPF ou chave de acesso.
- **Visualizador Técnico de XML:**
  - Aba técnica com realce de sintaxe colorido, numeração de linhas e ações rápidas para copiar o código ou baixar o arquivo.

---

### 3. Depreciação Fiscal & Ativo Imobilizado
- **Gestão Multiempresa:**
  - Cadastro de múltiplas empresas por Razão Social, Nome Fantasia e CNPJ.
  - Regras de depreciação contábil configuráveis por empresa ativa (*Proporcional aos dias*, *Mês cheio de aquisição* ou *Mês subsequente*).
- **Categorização Contábil:**
  - Grupos de ativos com taxas de depreciação anual (%) e vida útil pré-definida (Máquinas e Equipamentos, Veículos, Equipamentos de Informática, Móveis e Utensílios, Edificações).
- **Motor Linear em Centavos:**
  - Cálculo estritamente em números inteiros (centavos), eliminando imprecisões e desvios de arredondamento de ponto flutuante (*float*).
  - Cálculo proporcional (*pro-rata die*) no primeiro mês considerando os dias restantes a partir da data de aquisição.
  - Ajuste residual automático de centavos na última competência para zerar a diferença em relação ao valor depreciável total.
- **Histórico e Quotas Retroativas:**
  - Geração automática e em lote do histórico de competências passadas para bens com data de aquisição anterior à competência ativa.
- **Controle de Baixa e Reativação:**
  - Registro de baixa patrimonial por motivo de venda, perda, descarte ou sucata com data de cessação de quotas.
  - Opção para reativação imediata de bens baixados.
- **Configuração e Exportação CSV Personalizada:**
  - Mapeamento dinâmico de colunas para adequação a qualquer software contábil (ex.: Domínio Sistemas).
  - Customização de separadores (`;` ou `,`), padrões monetários (brasileiro `1.234,56` ou internacional `1234.56`) e formatação de datas.

---

### 4. Buscador NF (Consulta e Distribuição SEFAZ & NFS-e Nacional)
- **Seleção e Sincronização Integrada de Workspace Fiscal:**
  - Alternância intuitiva no cabeçalho entre o ecossistema **SEFAZ (NF-e e CT-e)** e o **NFS-e Nacional (ADN / SEFIN)**.
  - Botão **Sincronizar** integrado diretamente na barra de filtros/NSU do workspace, ao lado dos botões `Reset NF-e` e `Reset CT-e`, adaptando-se dinamicamente ao contexto ativo.
  - Preservação da empresa ativa, certificados associados e filtros temporais durante a alternância.
- **Filtros Rápidos e Gestão de Empresas no Card:**
  - Card da empresa na barra lateral com grade de 4 botões para filtro instantâneo por modelo (**NF-e**, **CT-e**, **NFS-e** e **Todos**), com destaque do filtro ativo.
  - Ações diretas para **Editar** dados cadastrais e **Excluir Empresa** com confirmação de segurança e remoção atômica local.
- **Consulta e Distribuição Oficial SEFAZ:**
  - Comunicação nativa com os Web Services oficiais de Distribuição de DF-e de Interesse dos Atores (NF-e e CT-e).
  - Consulta incremental baseada em NSU (Número Seqüencial Único), registrando o `ultNSU` e o `maxNSU` por empresa.
  - Prevenção automática e inteligente contra consumo indevido (*cStat 656*), respeitando as diretrizes e intervalos de requisições da SEFAZ.
- **NFS-e Nacional (Padrão Oficial ADN e SEFIN):**
  - Implementação estrita do contrato wire oficial (`OfficialNfseWireContract`) baseado nas especificações OpenAPI/Swagger oficiais do governo (`/DFe/{NSU}`, `/nfse/{chaveAcesso}` e `/NFSe/{chaveAcesso}/Eventos`).
  - Suporte completo a chaves de acesso de 50 dígitos numéricos (padrão oficial nacional).
  - Consulta e sincronização incremental via Ambiente de Dados Nacional (ADN) a partir de NSU zero com descompactação automática gzip base64.
  - Tratamento nativo e resiliente de respostas HTTP 404 do ADN como conclusão com zero novos documentos (`NO_DOCUMENTS`), mantendo o estado `IDLE` e prevenindo falso-positivos de erro.
  - Consulta direta por chave de acesso via Secretaria de Finanças Nacional (SEFIN) sem afetar o cursor de distribuição.
  - Acompanhamento, decodificação e vinculação atômica de eventos fiscais (suporte completo a `<pedRegEvento>`, `<infPedReg>`, extração recursiva de `<chNFSe>` e eventos de cancelamento).
- **Certificados Digitais ICP-Brasil & Diagnóstico Amigável:**
  - Integração nativa com o Windows Certificate Store (`CurrentUser\My`) e suporte completo a certificados modelo A1 (.pfx / .p12).
  - Exibição de certificados válidos por padrão na vinculação, com alternância para "Mostrar expirados".
  - Mensagens claras e orientadoras em falhas de certificado no Windows, com suporte para ativação em gerenciadores externos de certificados digitais (tokens/cloud) e campo de detalhes técnicos copiável.
  - Criptografia e chaves privadas estritamente mantidas em memória local segura, sem envio a terceiros.
- **Download e Organização de Arquivos XML:**
  - Descompactação automática de documentos retornados nos lotes oficiais.
  - Armazenamento físico atômico estruturado por empresa, tipo de documento e ambiente.
  - Exportação em lote de XMLs com geração de arquivos `.zip` organizados para NF-e, CT-e e NFS-e Nacional (com aviso orientador sobre PDF).
- **Ambientes de Operação Independentes:**
  - Alternância facilitada entre **Produção** e **Homologação** (para SEFAZ) e **Produção** e **Produção Restrita** (para NFS-e Nacional), com cursores NSU estritamente isolados.
- **Histórico e Consulta Local:**
  - Tabelas com busca instantânea, paginação, filtros por status, período, prestador, tomador e chave de acesso.
  - Ações rápidas para download de XML, abertura de pasta e inspeção detalhada de metadados e eventos.

---

### 5. Central de Configurações Modular
Organizada em 5 abas especializadas:
- **Geral:** Gestão de tema visual (Claro, Escuro e Sistema), mapa de atalhos de teclado e informações de versão.
- **NF View:** Preferências visuais da DANFE, políticas de desduplicação de arquivos repetidos na importação, e manutenção da base de documentos fiscais.
- **Depreciação:** Regra padrão de início de depreciação da empresa ativa, padrões de formatação numérica e monetária para exportações CSV e atalho ao configurador de colunas.
- **Buscador NF:** Configuração do diretório de salvamento dos XMLs baixados, gerenciamento de certificados digitais A1 e alternância de ambiente (Produção / Homologação).
- **Backup & Restauração:** Criação de cópias sob demanda, restauração assistida com inspeção prévia e agendamento periódico com regras de retenção.

---

### 6. Sistema de Backup Estruturado e Restauração Segura (.wfb)
- **Pacote Autocontido `.wfb`:**
  - Arquivo compactado contendo metadados completos (`manifest.json`), base de dados SQLite consistente e todos os arquivos XML físicos do NF View.
- **Inspeção Prévia com Contadores Reais:**
  - Antes de executar a restauração, o sistema inspeciona o arquivo e apresenta ao usuário os totais exatos de notas, eventos fiscais, empresas, bens e competências contidas no backup.
- **Restauração Seletiva:**
  - Permite restaurar seletivamente os módulos desejados (**NF View**, **Depreciação** e/ou **Configurações Gerais**).
- **Proteção por Backup de Emergência Automático:**
  - Antes de qualquer escrita durante a restauração, o sistema gera compulsoriamente um snapshot de segurança do estado atual do banco.
- **Transação Atômica com Rollback:**
  - Operação sob transação única do SQLite. Qualquer falha técnica provoca a reversão atômica sem corromper o banco de dados.
- **Portabilidade de Caminhos de XMLs:**
  - Os caminhos originais dos documentos são resolvidos dinamicamente por nome base de arquivo (*basename*), permitindo migração de backups entre computadores e perfis distintos sem perda de vínculos.
- **Compatibilidade Retroativa:**
  - Suporte total para inspeção e importação de bases de dados legadas no formato `.db`.

---

### 7. Sistema de Atualização Integrada
- **Download Interno no Aplicativo:** O instalador é transferido diretamente dentro do Workspace Fiscal, sem necessidade de download manual pelo navegador.
- **Barra de Progresso Real:** Monitoramento em tempo real do percentual e velocidade do download.
- **Instalação e Reinício:** Notificação quando o pacote estiver pronto, aplicando o update e reiniciando a aplicação com um clique.
- **Detecção de Distribuição:** Tratamento adequado para instalações convencionais (NSIS) e executáveis portáteis (*Portable*).

---

## Formatos e Modelos Suportados

| Modelo | Documento | Padrão / Layout | Parser Embutido |
| :---: | :--- | :--- | :--- |
| **55** | **NF-e** (Nota Fiscal Eletrônica de Mercadorias) | SEFAZ Nacional (ProcNFe / NFe v4.00) | `NFeParser` |
| **65** | **NFC-e** (Nota Fiscal de Consumidor Eletrônica) | SEFAZ Estadual | `NFeParser` |
| **57** | **CT-e** (Conhecimento de Transporte Eletrônico) | SEFAZ DACTE Rodoviário v3.00/v4.00 | `CTeParser` |
| **-** | **NFS-e** (Nota Fiscal de Serviços Eletrônica) | Padrão Nacional / ABRASF (CompNfse / Nfse) | `NFSeParser` |
| **-** | **CC-e** (Carta de Correção Eletrônica) | Evento SEFAZ 110110 | `CCeParser` |
| **-** | **ZIP** (Lote Compactado) | Arquivos `.zip` com múltiplos XMLs em pastas | `adm-zip` |
| **-** | **WFB** (Workspace Fiscal Backup) | Pacote estruturado com banco, manifesto e XMLs | `adm-zip` |

---

## Arquitetura e Tecnologias

A aplicação opera localmente no computador do usuário, desacoplando a interface visual em React do processo de dados e API local em Node.js/Express:

```
[ Electron 33 (Desktop Runtime) ]
   ├── [ Webview / Renderer ] ── React 19 + Tailwind CSS 4 + Lucide Icons + Motion
   └── [ Node Main Process ]  ── IPC Seguro + Servidor Local Express
                                    ├── Parsers Fiscais XML (fast-xml-parser)
                                    ├── Motor de Depreciação Linear em Centavos
                                    ├── Motor de Backup Portável (.wfb)
                                    └── Banco Local SQLite (Modo WAL) + Drizzle ORM
```

### Tecnologias Utilizadas

- **Frontend:**
  - React 19
  - TypeScript 5.8
  - Tailwind CSS 4
  - Motion (Framer Motion)
  - Lucide React (Iconografia vetorial)
  - Zustand (Gerenciamento de Estado Global)
  - React Syntax Highlighter (Realce de sintaxe Prism)
  - React Resizable Panels
- **Backend & Processamento:**
  - Node.js & Express 4
  - Fast-XML-Parser (Parser XML performático com preservação de estrutura)
  - Adm-Zip (Compactação e extração de pacotes `.zip` e `.wfb`)
  - Multer (Recepção de payloads de arquivos)
  - Pino & Pino-Pretty (Logging estruturado)
  - Helmet & Rate Limiting (Segurança de rotas internas)
  - Zod (Validação de esquemas e tipagens de entrada)
- **Persistência de Dados:**
  - SQLite (Banco de dados relacional local offline com modo WAL)
  - Drizzle ORM & Drizzle Kit (Mapeamento relacional e migrações tipadas)
  - LibSQL Client
- **Runtime Desktop & Empacotamento:**
  - Electron 33
  - Electron Builder (Instaladores NSIS e executáveis portáteis)
  - Electron Updater (Atualizações automáticas via GitHub Releases)
  - ESBuild (Compilação do processo principal e preload)
- **Qualidade e Testes:**
  - Vitest (Suíte de testes unitários para cálculo contábil, parsers fiscais e rotinas de backup)
  - TypeScript Compiler (`tsc --noEmit`)

---

## Estrutura do Projeto

```
workspace-fiscal/
├── docs/                       # Documentação técnica e capturas de tela do sistema
│   └── screenshots/            # Imagens em alta resolução utilizadas no repositório
├── electron/                   # Processo principal do Electron
│   ├── buscador/               # Handlers IPC exclusivos do módulo Buscador NF
│   ├── main.ts                 # Inicialização da janela, servidor Express e handlers de IPC
│   ├── preload.ts              # Script de contexto seguro exposto ao frontend
│   └── tsconfig.json           # Configuração de compilação do Electron
├── src/
│   ├── api/                    # Servidor local Express
│   │   ├── routes/             # Rotas de documentos, workspace, importação, depreciação e backup
│   │   ├── services/           # Serviços de negócio (importação, cálculo, exportação, backup)
│   │   └── app.ts              # Configuração dos middlewares e rotas Express
│   ├── core/                   # Domínio e regras de negócio
│   │   ├── buscador/           # Motor SEFAZ (distribuição DF-e, certificados A1, NSU e storage)
│   │   ├── parsers/            # Extratores de NF-e, NFC-e, NFS-e e CT-e
│   │   ├── danfe/              # Formatadores de moeda, CNPJ/CPF, chaves e datas
│   │   ├── depreciation/       # Motor linear de cálculo de depreciação em centavos
│   │   └── updater/            # Serviço de integração de atualizações
│   ├── db/                     # Banco de dados local
│   │   ├── schema.ts           # Definição das tabelas em Drizzle ORM
│   │   └── index.ts            # Inicialização, pragmas do SQLite e migrações automáticas
│   └── web/                    # Interface gráfica do usuário (React)
│       ├── components/         # Componentes compartilhados e modais do sistema
│       │   └── settings/       # Abas modulares da Central de Configurações (Geral, NF, Deprec, Buscador)
│       ├── features/           # Módulos funcionais da aplicação
│       │   ├── buscador/       # Módulo Buscador NF (consultas SEFAZ, histórico, splash screen e ações)
│       │   ├── documents/      # Visualizadores DANFE, DANFSE, DACTE e lista de documentos
│       │   ├── depreciation/   # Gestão de bens, cronograma, categorias e exportador CSV
│       │   ├── home/           # Hub inicial do sistema (3 módulos horizontais)
│       │   └── workspace/      # Gerenciador da árvore de pastas fiscais
│       ├── layouts/            # Layout principal e barras de navegação
│       ├── stores/             # Stores Zustand (workspace, depreciação e buscador)
│       └── main.tsx            # Ponto de entrada da aplicação React
├── storage/                    # Diretório local para armazenamento físico de XMLs importados
├── scripts/                    # Scripts utilitários de execução e inicialização
├── package.json                # Metadados do projeto, scripts e dependências
├── vite.config.ts              # Configuração do Vite
└── tsconfig.json               # Configuração do TypeScript
```

---

## Instalação e Execução

### Pré-requisitos

- **Node.js:** Versão 20.x ou superior recomendada.
- **npm:** Versão 10.x ou superior.

### Instalação

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/sAlly-19/workspace-fiscal.git
cd workspace-fiscal
npm install
```

### Modo de Desenvolvimento

Para iniciar o Vite e a janela do Electron simultaneamente em modo de desenvolvimento com hot-reload:

```bash
npm run dev
```

Caso queira executar apenas a interface Web no navegador:

```bash
npm run dev:web
```

### Build e Empacotamento

Para compilar o frontend e os scripts do Electron:

```bash
npm run build
```

Para gerar os pacotes executáveis de produção para Windows (instalador NSIS e executável portátil):

```bash
npm run package
```

Os arquivos compilados estarão disponíveis no diretório `release/`.

### Testes Automatizados

Para executar toda a suíte de testes automatizados:

```bash
npm test
```

### Validação de Tipos

Para verificar a integridade da tipagem TypeScript em todo o projeto:

```bash
npm run lint
```

---

## Histórico de Versões e Novidades

O Workspace Fiscal mantém o histórico documentado de todas as suas versões e recursos lançados, acessível também no modal interno de novidades da aplicação:

### Versão 4.5.1 (Atual)

- Campo de busca do NF View corrigido, sem o contorno verde interno que transbordava o campo.
- Depreciação: consulta do valor do bem por data no histórico, com cálculo proporcional por dia, painel completo e destaque da linha no cronograma.
- Gestão de empresas no cabeçalho global (cadastrar, editar e excluir com confirmação e sincronização entre módulos) e remoção da tela Empresas da Depreciação.

### Versão 4.5.0

- Pastas do NF View vinculadas à empresa ativa, com transferência de subpastas e documentos e sugestões para classificar pastas sem vínculo.
- Impressão em lote e exportação PDF com o mesmo DANFE, DACTE e DANFSE do visualizador.
- Busca global acima dos cartões, configurações simplificadas e marca oficial nas novidades.
- Barra lateral do Buscador NF focada na empresa ativa.
- Verificação de releases após 10 segundos e a cada 30 minutos.

### Versão 4.0.0
- **Nova identidade visual Precision Dark/Light:**
  - Acento único esmeralda, superfícies neutras em zinc, badges semânticas dessaturadas e tipografia Inter + JetBrains Mono com algarismos tabulares.
  - Cabeçalho global de 56px, sub-toolbars de 48px e Status Bar de 24px padronizados entre Hub, NF View, Depreciação Fiscal e Buscador NF.
- **Carregamento unificado entre módulos:**
  - Tela de carregamento compartilhada (`ModuleSplashScreen`) com atraso anti-flicker de 150ms, mensagens por módulo e suporte a `prefers-reduced-motion`.
  - Splash exibido dentro da área de conteúdo, preservando cabeçalho e Status Bar visíveis durante o carregamento.
- **Acabamento visual e acessibilidade:**
  - Modais de Configurações, Sobre e Novidades alinhados ao tema ativo, com foco em contraste legível em modo claro e escuro.
  - Compatibilidade preservada com bancos SQLite e backups `.wfb` das versões 3.x.

### Versão 3.5.4
- **Envio Direto de Notas do Buscador para o NF View:**
  - Encaminhamento individual (botão de envio por linha na tabela) ou em lote (barra inferior de ações) de notas localizadas na SEFAZ diretamente para pastas e subpastas do NF View.
  - Modal inteligente de seleção de pasta de destino com suporte a busca em tempo real e criação inline de novas pastas sem sair do fluxo.
  - Sincronização via API de importação, deduplicação automática e notificação Toast com ação direta para abrir a pasta de destino com 1 clique.
- **Busca Rápida com Filtros Segmentados no NF View:**
  - Dropdown com modos de busca especializados: Número da Nota, Tipo de Documento (NF-e, NFC-e, NFS-e, CT-e), Fornecedor/Emitente, Data de Emissão e Valor.
  - Seletor nativo de calendário para filtro por data e máscara monetária para pesquisa por valor financeiro.
  - Animações fluidas de abertura e transição respeitando a identidade visual do sistema.
- **Controle de Importação e Cancelamento Seguro:**
  - Botão de cancelamento de importações em andamento no modal de progresso.
  - Janela de confirmação com elevação de camada (`z-[70]`), garantindo visibilidade e usabilidade tanto no modo normal quanto minimizado em bolha.
  - Preservação integral das notas fiscais que já foram processadas até o momento da solicitação de interrupção.

### Versão 3.5.3
- **Reconciliação e Deduplicação Inteligente de Pastas Monitoradas:**
  - Reconciliação global em lote para diretórios locais e de rede (`Z:\`, downloads e subpastas).
  - Sniffer rápido inteligente com reconhecimento de Inutilizações (`<infInut>`), Eventos (`<procEventoNFe>`, `<procEventoCTe>`) e NFS-e convertidas (`<N_DA_NFSE>`, `<CPFCNPJ_PRESTADOR>`).
  - Persistência persistente em banco SQLite (`folder_watch_files`) com inserções em lote em chunks otimizados de 100 itens, eliminando alertas falsos ao reabrir o app.
- **Ocultação de Documentos Não Identificados (S/N e R$ 0,00):**
  - Nova opção em *Configurações ➔ NF View*: "Ocultar Documentos Não Identificados (S/N)".
  - Filtro reativo para eventos fiscais, cancelamentos ou XMLs incompletos sem número/emitente, com contador em tempo real no menu e badge discreto na listagem (`X ocultas`).
- **Novo Toolbar Executivo Minimalista no Visualizador de Notas:**
  - Redesenho do cabeçalho superior do visualizador de DANFE/XML com layout limpo em linha única.
  - Ações secundárias consolidadas em dropdown elegante (Copiar Chave, Baixar XML, Depreciar Bem e Busca na Nota com atalhos de teclado).
- **Garantia de Compilação no Launcher e Boot:**
  - `launch.bat` e `npm run dev:electron` atualizados para sempre compilar o backend Electron previamente, garantindo execução sincronizada.

### Versão 3.5.2
- **Conformidade Tributária 2026 (IBS, CBS e Imposto Seletivo):**
  - Extração híbrida para layout plano e agrupadores oficiais da NT 2024.002 / NT 2025.002 (`gIBSCBS`, `gIBS`, `gCBS`, `IBSCBSTot`) nos parsers NF-e, CT-e e NFS-e.
  - Exibição analítica condicional no DANFE e na aba "Dados da Nota", preservando 100% da visualização legada para notas anteriores a 2026.
- **CNPJ Alfanumérico da RFB & Chaves de Acesso Estritas:**
  - Implementação da validação oficial Módulo 11 para CNPJs com letras (IN RFB 2.229/2024) com paridade matemática.
  - Validação posicional estrita em chaves de 44 caracteres, restringindo caracteres alfanuméricos exclusivamente às posições da raiz e filial do CNPJ.
- **Autenticidade SEFAZ & Assinatura Digital XMLDSig:**
  - Detecção automática de integridade criptográfica XMLDSig e mapeamento visual de protocolos SEFAZ (`cStat 100/150` para Autorizada, `101/151/110/301/302/303` para Cancelada/Denegada e badges para ausência de protocolo).
- **Banco SQLite Unificado em Modo WAL & Supervisor de Servidor Local:**
  - Consolidação física de todos os dados do sistema em banco SQLite único com `PRAGMA journal_mode = WAL`, `busy_timeout = 5000` e integridade referencial.
  - Sistema de backup `.wfb` com snapshot atômico via `VACUUM INTO` e integridade criptográfica SHA-256.
  - Supervisor de servidor local Express com auto-recuperação transparente em backoff exponencial contra quedas.
- **Otimização de Performance 60 FPS & Observabilidade Segura (LGPD):**
  - Renderização progressiva (chunking) e memoização estrita via `React.memo` para navegação fluida em pastas com 1.000+ documentos e notas fiscais com centenas de itens.
  - Anonimização LGPD recursiva em logs contra vazamento de senhas, chaves privadas e tokens.
  - Pipeline de CI/CD automatizado via GitHub Actions cobrindo lint, testes e builds.

### Versão 3.5.1
- **Buscador NF — Sincronização Dividida NF-e e CT-e:**
  - Botões dedicados e independentes para "Sincronizar NF-e" e "Sincronizar CT-e" com controle de concorrência individual e histórico desacoplado.
- **Validação Prévia de Saúde do Certificado Digital (Pre-flight Check):**
  - Verificação em tempo real da presença e validade do certificado no repositório do Windows antes do envio de consultas para a SEFAZ, prevenindo erros indevidos de comunicação e consumo acidental de cotas.
  - Badges visuais imediatos no cabeçalho e na barra lateral (🟢 Conectado / 🟡 Não detectado / 🔴 Expirado).
- **Cronômetro de Cooldown SEFAZ em Tempo Real:**
  - Contagem regressiva ao vivo nos botões de sincronização (`⏳ NF-e (mm:ss)` / `⏳ CT-e (mm:ss)`) em situações de rate-limit (*cStat 656*), com bloqueio automático até o encerramento do prazo regulamentar.
- **Central de Auditoria — Logs de Atividades do Sistema:**
  - Nova aba "Logs de Atividades" nas Configurações com histórico completo de eventos de sincronização SEFAZ, operações de backup, restaurações e erros operacionais.
  - Filtros rápidos por módulo (Buscador, Backup, Workspace, Geral) e nível de severidade (INFO, WARN, ERROR), painel lateral detalhado e botão para cópia imediata do log.
- **Resiliência de Arquivos & Importação Estável:**
  - Gravação atômica blindada contra travas transitórias do Windows (antivírus e indexador) com 7 retentativas em backoff exponencial e fallback automático de cópia (`safeReplaceFileSync`).
  - Suporte completo à rota `POST /api/import/upload` para importação de arquivos fiscais via arrastar e soltar (drag-and-drop) na tela principal do NF View.
- **Componentização e Refatoração Modular:**
  - Decomposição modular de mais de 20 grandes arquivos em submódulos desacoplados, com preservação de 100% dos comportamentos e cobertura de testes unitários.

### Versão 3.5.0
- **Buscador NF — Filtros Rápidos no Card e Gestão de Empresas:**
  - Grade de filtros rápidos no card da empresa ativa com botões para NF-e, CT-e, NFS-e e Todos com destaque de seleção ativa e alternância imediata de workspace.
  - Ações diretas para edição e exclusão segura de empresas na barra lateral e modal de edição, com confirmação e remoção atômica.
- **Sincronização na Barra de Ferramentas & Lote ZIP para NFS-e:**
  - Reposicionamento do botão Sincronizar na barra de filtros/NSU do workspace ao lado dos controles de reset.
  - Suporte a seleção e download em lote de documentos NFS-e com geração de arquivo ZIP e aviso automático sobre indisponibilidade de PDF para o padrão nacional.
- **Certificados Digitais & Tratamento Humanizado de Diagnósticos:**
  - Exibição de certificados válidos por padrão no Windows Certificate Store com alternância de exibição de certificados expirados.
  - Mensagens claras e orientadoras em falhas de certificado no Windows, com suporte e instrução para ativação em gerenciadores externos de certificados digitais (tokens/cloud).
  - Área dedicada de detalhes técnicos com botão "Copiar erro" para auditoria e suporte.

### Versão 3.0.0
- **Módulo Buscador NF:**
  - Consulta e distribuição incremental direta com a SEFAZ Nacional para NF-e (Modelo 55) e CT-e (Modelo 57).
  - Suporte completo ao ecossistema da NFS-e Nacional via Ambiente de Dados Nacional (ADN) e consulta direta na Secretaria de Finanças Nacional (SEFIN), com contratos baseados nos schemas Swagger oficiais.
  - Controle inteligente de NSU, prevenção contra bloqueios por consumo indevido (*cStat 656*) e tratamento nativo de código HTTP 404 como ausência de novos documentos (*NO_DOCUMENTS*).
  - Extração e persistência atômica de eventos fiscais da NFS-e (`pedRegEvento`, `infPedReg`, `chNFSe` e eventos de cancelamento).
- **Certificados Digitais ICP-Brasil (A1):**
  - Gerenciamento local e criptografado de credenciais via Windows Certificate Store e arquivos `.pfx`/`.p12`.
  - Chaves privadas mantidas estritamente em memória local sem exposição.
- **Produtividade e Layout Unificado:**
  - Tela inicial distribuída horizontalmente com os 3 módulos: **NF View**, **Depreciação Fiscal** e **Buscador NF**.
  - Sincronização inteligente no cabeçalho adaptada ao módulo ativo.
  - Download em lote e exportação de XMLs em pacotes compactados `.zip`.

### Versão 2.5.3
- **Atualização Integrada no Próprio Aplicativo (In-App Auto-Updater):**
  - Download interno verificado do instalador ou pacote executável sem necessidade de navegadores externos.
  - Barra de progresso em tempo real com taxa de transferência (MB/s) e aplicação do update com um clique.
- **Sistema de Backup Estruturado (.wfb) e Restauração Segura:**
  - Pacote autocontido `.wfb` com banco SQLite, manifesto de integridade e arquivos XML físicos.
  - Restauração seletiva por módulo e criação compulsória de backup de emergência prévio.
- **Exportação Direta e Modularização da Depreciação:**
  - Ação de exportação direta de planilhas CSV com separação do configurador de colunas.
  - Refatoração modular da arquitetura do motor de depreciação contábil.

### Versão 2.5.2
- **Filtros Avançados e Ordenação na Lista de Bens:**
  - Filtro simultâneo por Categoria, Status (Ativos / Baixados) e Ano de Aquisição.
  - Busca instantânea e ordenação interativa com cliques diretos nos cabeçalhos das colunas.
- **Depreciação Retroativa em Lote com Gravação de Arquivo:**
  - Cálculo exato de quotas acumuladas para intervalos selecionados e diálogo nativo para salvar a planilha CSV.
  - Compatibilidade com Excel com codificação UTF-8 BOM (`\uFEFF`) e quebras de linha Windows CRLF.
- **Edição e Gerenciamento de Categorias:**
  - Edição direta de nome e taxa anual padrão na listagem de categorias com atualização automática dos bens vinculados.

### Versão 2.5.1
- **Layout Customizável de Colunas no CSV:**
  - Seleção livre das colunas (A até G) de cada campo contábil para integração com qualquer software contábil (ex.: Domínio Sistemas).
  - Pré-visualização em tempo real e customização de delimitadores.
- **Visualizador de DANFE: Zoom Interativo e Cópia de Dados:**
  - Controles de zoom por botões e atalhos (`Ctrl + Scroll`, `+`, `-`, `0`).
  - Seleção e cópia rápida de textos, chaves e CNPJs diretamente no layout da nota.
- **Atualizações Automáticas via GitHub:**
  - Verificação integrada com as releases oficiais do repositório no GitHub.

### Versão 2.5.0 (Base)
- **Módulo NF View — Gestão e Visualização de Documentos Fiscais:**
  - Leitor de XMLs para NF-e (Modelo 55), NFC-e (Modelo 65), CT-e (Modelo 57) e NFS-e (Padrão Nacional e ABRASF).
  - Visualizadores e impressões fiéis aos padrões oficiais SEFAZ (DANFE, DANFE NFC-e, DACTE e DANFSE).
  - Organização em árvore hierárquica de pastas (Workspaces) com movimentação e seleção em lote.
  - Visualizador técnico com realce de sintaxe XML colorido.
- **Módulo de Depreciação Contábil & Ativo Imobilizado:**
  - Motor de cálculo linear estritamente em números inteiros (centavos), eliminando desvios de arredondamento.
  - Taxas fiscais da Receita Federal pré-configuradas e ajuste proporcional de primeiro mês (*pro-rata die*).
  - Controle de baixas, motivos de cessação e reativação patrimonial.
- **Importação Flexível e Suporte a Arquivos ZIP:**
  - Importação via seleção ou arrastar e soltar (drag & drop), varredura recursiva de pastas e descompactação de lotes `.zip`.

---

## Segurança e Privacidade

- **Processamento 100% Offline e Local:** Os arquivos XML, cadastros de empresas e ativos patrimoniais são processados e armazenados exclusivamente no banco de dados SQLite local da máquina do usuário.
- **Isolamento de Contexto:** A execução do Electron adota `contextIsolation: true`, `nodeIntegration: false` e sandbox, restringindo o acesso do frontend exclusivamente aos métodos seguros declarados no script de *preload*.
- **Integridade Transacional:** As operações críticas sobre o banco de dados operam com modo WAL (*Write-Ahead Logging*) e transações imediatas para prevenir corrupção em casos de encerramento abrupto do sistema operacional.
- **Sem Telemetria ou Envio Externo:** A aplicação não envia dados fiscais ou contábeis para servidores externos de terceiros.

---

## Licença e Autoria

Desenvolvido para **Workspace Fiscal**.  
Projeto mantido por [sAlly-19](https://github.com/sAlly-19).
