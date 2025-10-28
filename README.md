# 🎯 Plataforma Dual: Formulários Premium + WhatsApp Dashboard

Sistema integrado que combina uma plataforma de formulários com qualificação de leads e um dashboard WhatsApp em tempo real com **etiquetas sincronizadas automaticamente**.

**Status:** ✅ 100% Funcional | Totalmente Integrado | Pronto para Produção  
**Última Atualização:** 28 de outubro de 2025  
**Versão:** 2.2.0 - **Sincronização Automática com Secrets (Portátil!)** 🎉

---

## ✨ Funcionalidades Principais

### 📋 Plataforma de Formulários
- ✅ Criação de formulários drag-and-drop
- ✅ Sistema de scoring e qualificação de leads
- ✅ Páginas de conclusão personalizadas
- ✅ Templates de design prontos
- ✅ Analytics e relatórios em tempo real
- ✅ Integração com Supabase

### 💬 WhatsApp Dashboard
- ✅ Gerenciador de conversas WhatsApp
- ✅ Integração com Evolution API
- ✅ Envio de texto, imagens, áudios, vídeos
- ✅ **Etiquetas em tempo real** mostrando estágio do cliente
- ✅ Modo demo (sem necessidade de API real)
- ✅ **Polling automático a cada 10 segundos**
- ✅ **Sincronização Supabase ↔ PostgreSQL**

### 🏷️ Sistema de Etiquetas Inteligente (NOVO!)

O diferencial deste sistema: **sincronização automática** entre formulários e WhatsApp!

| Etiqueta | Status | Significado |
|----------|--------|-------------|
| ✅ **Aprovado** | Verde | Completou formulário e foi aprovado |
| ❌ **Não Aprovado** | Cinza | Completou formulário mas não foi aprovado |
| 📊 **Em Análise** | Azul | Formulário completo aguardando aprovação |
| ⏳ **Incompleto** | Laranja | Iniciou mas não terminou |
| 👀 **Visualizou** | Amarelo | Abriu o link mas não começou |
| 📧 **Aguardando** | Amarelo claro | Link enviado mas não visualizou |
| ❓ **Não fez** | Cinza claro | Sem registro de formulário |

**Como funciona:**
1. Cliente recebe link do formulário via WhatsApp
2. Preenche o formulário (armazenado no Supabase)
3. Sistema sincroniza automaticamente para PostgreSQL local
4. Etiqueta aparece instantaneamente no WhatsApp Dashboard
5. Atualização em tempo real a cada 10 segundos

---

## 🚀 INÍCIO RÁPIDO

### ⚡ Setup Após Importação no Replit (AUTOMÁTICO)

**🔥 IMPORTANTE:** Execute o script de setup após importar o projeto!

```bash
# Opção 1: Script Automático (RECOMENDADO)
./setup-post-import.sh

# Opção 2: Manual
npm install --legacy-peer-deps
npm run db:push
npm run dev
```

**🎉 NOVIDADE: Sincronização AUTOMÁTICA com Secrets!**

✨ **O servidor agora faz TUDO automaticamente ao iniciar:**
- ✅ Inicializa as 4 etiquetas WhatsApp padrão
- ✅ **Sincroniza automaticamente os dados do Supabase** (se configurado)
- ✅ Atualiza as etiquetas nos leads existentes
- ✅ **Funciona perfeitamente após fresh import (exportar/importar ZIP)!**

**Você NÃO precisa mais rodar `curl` manualmente após importação!** 🚀

**Setup PORTÁTIL em 2 passos:**

1. **Configure os Secrets do Replit** (UMA VEZ, funciona para sempre):
   - Vá em **Tools → Secrets**
   - Adicione: `SUPABASE_URL = https://seu-projeto.supabase.co`
   - Adicione: `SUPABASE_ANON_KEY = sua-chave-anon`

2. **Reinicie o servidor** - Pronto! 🎉

**Vantagens dos Secrets:**
- ✅ **Portátil** - Funciona após exportar/importar ZIP
- ✅ **Automático** - Sincronização roda no startup
- ✅ **Seguro** - Credenciais não ficam no código

**Sincronização manual (opcional):**
```bash
# Apenas se quiser forçar uma nova sincronização
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

👉 **Guia completo:** [`GUIA_SETUP_POS_FRESH_IMPORT.md`](./GUIA_SETUP_POS_FRESH_IMPORT.md)

**⚠️ ATENÇÃO**: Se a plataforma mostrar APENAS WhatsApp (sem formulários), leia [`SETUP_POS_IMPORTACAO.md`](./SETUP_POS_IMPORTACAO.md)

### 📚 Documentação Completa de Setup

**👉 LEIA PRIMEIRO:** [SETUP_INICIAL.md](./SETUP_INICIAL.md)

Este guia contém TUDO que você precisa saber:
- ✅ Configuração de secrets/variáveis de ambiente
- ✅ Setup do PostgreSQL
- ✅ Configuração do Supabase
- ✅ **Sincronização obrigatória Supabase → PostgreSQL**
- ✅ Configuração da Evolution API (opcional)
- ✅ Troubleshooting de problemas comuns
- ✅ Checklist final de verificação

---

## 🏗️ Arquitetura do Sistema

### Stack Tecnológica

**Frontend:**
- React 18.3.1 + TypeScript 5.8.3
- Vite 5.4.19
- shadcn/ui (54 componentes)
- Tailwind CSS 3.4.17
- Wouter (routing)
- React Query (TanStack)

**Backend:**
- Node.js 20.x
- Express 5.1.0
- PostgreSQL (Replit Database)
- Drizzle ORM 0.44.6

**Integrações:**
- Supabase (formulários)
- Evolution API (WhatsApp)

### Dual Database Architecture

O sistema usa **2 bancos de dados** trabalhando juntos:

```
┌─────────────────┐         ┌──────────────────┐
│    SUPABASE     │         │   POSTGRESQL     │
│   (Remoto)      │◄────────┤   (Local Replit) │
│                 │  Sync   │                  │
│ - Formulários   │         │ - WhatsApp chats │
│ - Respostas     │         │ - Leads          │
│ - Submissions   │         │ - Configurações  │
└─────────────────┘         └──────────────────┘
        │                            │
        │                            │
        └────────────────────────────┘
                    │
              Sincronização
           (POST /api/leads/sync)
```

**Por que 2 bancos?**
- **Supabase:** Armazena formulários de forma segura e escalável
- **PostgreSQL:** Gerencia WhatsApp em tempo real com baixa latência
- **Sincronização:** Endpoint `/api/leads/sync-from-supabase` une os dois

---

## 📁 Estrutura do Projeto

```
.
├── client/                    # Frontend React
│   ├── src/
│   │   ├── components/       # Componentes UI reutilizáveis
│   │   ├── pages/            # Páginas de formulários
│   │   ├── whatsapp-platform/ # Dashboard WhatsApp completo
│   │   └── App.tsx
│   └── public/
│
├── server/                   # Backend Express
│   ├── index.ts             # Servidor principal
│   ├── routes.ts            # Rotas da API
│   ├── storage.ts           # Camada de dados
│   └── db.ts                # Conexão PostgreSQL
│
├── shared/
│   └── schema.ts            # Schema Drizzle (7 tabelas)
│
├── 🔥 SETUP_INICIAL.md      # GUIA DE SETUP OBRIGATÓRIO
├── SINCRONIZACAO_SUPABASE.md # Detalhes técnicos da sincronização
├── .env.example             # Exemplo de variáveis de ambiente
└── README.md                # Este arquivo
```

---

## 🗄️ Schema do Banco de Dados

### Tabelas PostgreSQL (7 total)

1. **forms** - Formulários criados
2. **form_submissions** - Respostas dos formulários
3. **completion_pages** - Páginas de finalização
4. **form_templates** - Templates de design
5. **app_settings** - Configurações globais (Supabase)
6. **configurations_whatsapp** - Configurações Evolution API
7. **leads** - 🔥 **Leads sincronizados (CRÍTICO para etiquetas!)**

Veja detalhes completos em [DATABASE.md](./DATABASE.md)

---

## 🔌 Endpoints da API

### Formulários
```
GET    /api/forms              # Listar formulários
POST   /api/forms              # Criar formulário
GET    /api/forms/:id          # Obter formulário
PUT    /api/forms/:id          # Atualizar formulário
DELETE /api/forms/:id          # Deletar formulário
POST   /api/submissions        # Enviar resposta
```

### Leads (Sincronização Supabase) 🔥 NOVO!
```
POST   /api/leads/sync-from-supabase  # 🔥 SINCRONIZAÇÃO CRÍTICA
GET    /api/leads/status/:phone       # Status do lead por telefone
GET    /api/leads                     # Listar todos os leads
PUT    /api/leads/:id/qualification   # Atualizar qualificação
```

### WhatsApp (Evolution API)
```
GET    /api/evolution/chats            # Listar conversas
POST   /api/evolution/send-message     # Enviar mensagem
POST   /api/evolution/send-media       # Enviar mídia
GET    /api/evolution/contacts         # Listar contatos
```

---

## 🎨 Rotas Frontend

| Rota | Descrição |
|------|-----------|
| `/` | Homepage de formulários |
| `/admin` | Criar/editar formulário |
| `/formularios` | Lista de formulários |
| `/dashboard` | Analytics e relatórios |
| `/configuracoes` | Configurar Supabase |
| `/whatsapp` | **Dashboard WhatsApp (etiquetas aqui!)** |
| `/whatsapp/settings` | Configurar Evolution API |
| `/form/:id` | Visualizar formulário |

---

## ⚙️ Configuração

### 1. Secrets Obrigatórios (Replit)

Configure em **Tools → Secrets**:

```
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
```

### 2. Database PostgreSQL

O Replit cria automaticamente quando você vai em **Tools → Database**.

### 3. Sincronização Inicial (OBRIGATÓRIO!)

**🔥 CRÍTICO após toda importação:**

```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

Isso sincroniza formulários existentes do Supabase para o PostgreSQL local, permitindo que as etiquetas apareçam no WhatsApp!

---

## 🚦 Como Testar

### 1. Testar Formulários

```bash
# 1. Acesse /admin e crie um formulário
# 2. Acesse /formularios e copie o link
# 3. Preencha o formulário
# 4. Veja os dados em /dashboard
```

### 2. Testar Etiquetas WhatsApp (NOVO!)

```bash
# 1. Execute a sincronização:
curl -X POST http://localhost:5000/api/leads/sync-from-supabase

# 2. Acesse /whatsapp
# 3. Veja as etiquetas aparecerem automaticamente
# 4. Atualizações a cada 10 segundos
```

### 3. Testar WhatsApp Real (Opcional)

```bash
# 1. Configure Evolution API em /whatsapp/settings
# 2. Teste a conexão
# 3. Envie mensagens pelo dashboard
```

---

## 🛠️ Scripts Disponíveis

```bash
npm run dev          # Inicia servidor de desenvolvimento
npm start            # Inicia servidor de produção
npm run build        # Build do frontend para produção
npm run db:push      # Sincroniza schema do banco
npm run lint         # Executa linting
```

---

## 🐛 Troubleshooting

### Etiquetas não aparecem no WhatsApp

**Causa:** Dados do Supabase não foram sincronizados.

**Solução:** Execute a sincronização

```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

### Servidor não inicia

**Solução:** Reinstale dependências

```bash
npm install --legacy-peer-deps
npm run dev
```

### Database não conecta

**Solução:** Crie o PostgreSQL database em **Tools → Database**

### Formulários não carregam

**Solução:** Configure Supabase em **Tools → Secrets**

```
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
```

---

## 📖 Documentação Adicional

- **[SETUP_INICIAL.md](./SETUP_INICIAL.md)** - 🔥 **LEIA PRIMEIRO!** Guia completo de setup
- **[SINCRONIZACAO_SUPABASE.md](./SINCRONIZACAO_SUPABASE.md)** - Detalhes técnicos da sincronização
- **[.env.example](./.env.example)** - Exemplo de variáveis de ambiente
- **[replit.md](./replit.md)** - Configurações específicas do Replit
- **[CORRECAO_INTEGRACAO_FORMULARIOS_WHATSAPP.md](./CORRECAO_INTEGRACAO_FORMULARIOS_WHATSAPP.md)** - Histórico de correções

---

## 🔐 Segurança

- ✅ Secrets gerenciados via variáveis de ambiente
- ✅ Validação de uploads de arquivos
- ✅ Sanitização de inputs
- ✅ Proteção contra SQL injection (Drizzle ORM)
- ✅ Autenticação Evolution API

---

## 📊 Monitoramento

O sistema inclui logs detalhados para debugging:

```bash
# Logs incluem:
# - Busca de leads
# - Sincronização Supabase ✅
# - Normalização de telefones
# - Requisições da Evolution API
# - Status de conexão
```

Acesse o Console do Replit para ver logs em tempo real.

---

## 🚀 Deploy

O sistema está configurado para **Autoscale Deployment** no Replit.

```bash
# Build de produção
npm run build

# Inicia em modo produção
npm start
```

**Variáveis necessárias:**
- `DATABASE_URL` (automático no Replit)
- `SUPABASE_URL` (via Secrets)
- `SUPABASE_ANON_KEY` (via Secrets)

---

## 📞 Suporte

Se você encontrar problemas após importação:

1. ✅ **PRIMEIRO:** Leia [SETUP_INICIAL.md](./SETUP_INICIAL.md)
2. ✅ Verifique os logs do workflow "Server"
3. ✅ **Execute a sincronização Supabase** (crítico!)
4. ✅ Confirme que todos os Secrets estão configurados
5. ✅ Execute `npm run db:push` para sincronizar schema

---

## 🎯 Próximos Passos Após Importação

1. ✅ **Leia [SETUP_INICIAL.md](./SETUP_INICIAL.md)** completamente
2. ✅ Configure os Secrets (Supabase)
3. ✅ Execute `npm install --legacy-peer-deps`
4. ✅ Execute `npm run db:push`
5. ✅ Inicie o servidor `npm run dev`
6. ✅ **Execute a sincronização Supabase** (CRÍTICO!)
7. ✅ Acesse `/whatsapp` e veja as etiquetas funcionando

---

## ⚡ Comandos Rápidos - Cola de Referência

```bash
# Setup completo após importação
npm install --legacy-peer-deps
npm run db:push
npm run dev
curl -X POST http://localhost:5000/api/leads/sync-from-supabase

# Verificar configuração
env | grep DATABASE_URL
env | grep SUPABASE

# Build para produção
npm run build
npm start
```

---

## 📝 Licença

Proprietary - Todos os direitos reservados

---

**Desenvolvido para funcionar perfeitamente no Replit com sincronização automática de leads!** 🚀

**Última atualização:** Sistema de etiquetas WhatsApp integrado com sincronização Supabase ↔ PostgreSQL (27/10/2025)
