# 🚀 SETUP INICIAL - Guia Completo de Configuração

Este guia garante que seu projeto funcione perfeitamente após importação no Replit, com todas as configurações necessárias para exibir os estágios dos clientes no WhatsApp Dashboard.

## 📌 IMPORTANTE: Execute este setup após TODA importação/exportação do projeto!

Quando você importa um projeto no Replit, o código e schema do banco de dados são migrados automaticamente, **MAS** os seguintes itens precisam ser configurados manualmente:
- ❌ Secrets/variáveis de ambiente
- ❌ Conteúdo do banco de dados (dados reais)
- ❌ Sincronização inicial Supabase → PostgreSQL

---

## ✅ PASSO 1: Verificar Dependências

### 1.1 Instalar pacotes Node.js

```bash
npm install
```

Se houver conflitos de dependências, use:

```bash
npm install --legacy-peer-deps
```

### 1.2 Verificar Database URL

O Replit configura automaticamente a variável `DATABASE_URL` quando você cria um PostgreSQL database. Verifique se ela existe:

```bash
env | grep DATABASE_URL
```

Se não existir, vá em **Tools → Database** no Replit e crie um banco PostgreSQL.

---

## ✅ PASSO 2: Configurar Secrets (Variáveis de Ambiente)

### 2.1 Secrets Obrigatórios

Vá em **Tools → Secrets** no Replit e adicione:

| Secret | Valor | Onde Encontrar |
|--------|-------|----------------|
| `SUPABASE_URL` | `https://seu-projeto.supabase.co` | [Supabase Dashboard](https://supabase.com/dashboard) → Settings → API |
| `SUPABASE_ANON_KEY` | `eyJhbGci...` | [Supabase Dashboard](https://supabase.com/dashboard) → Settings → API → anon/public key |

### 2.2 Secrets Opcionais (para WhatsApp Real)

| Secret | Valor | Descrição |
|--------|-------|-----------|
| `EVOLUTION_API_URL` | `https://sua-api.com` | URL da sua Evolution API |
| `EVOLUTION_API_KEY` | `sua-chave-api` | Chave de autenticação da Evolution API |

**Nota:** Você também pode configurar a Evolution API diretamente pelo painel em `/whatsapp/settings` após o sistema estar rodando.

---

## ✅ PASSO 3: Criar e Sincronizar Schema do Banco de Dados

### 3.1 Sincronizar Schema

Execute o comando para criar todas as 7 tabelas no PostgreSQL:

```bash
npm run db:push
```

Você deve ver uma confirmação das seguintes tabelas criadas:
- ✅ `forms`
- ✅ `form_submissions`
- ✅ `completion_pages`
- ✅ `form_templates`
- ✅ `app_settings`
- ✅ `configurations_whatsapp`
- ✅ `leads`

### 3.2 Verificar Tabelas Criadas

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Ou use a ferramenta **Database** do Replit para visualizar as tabelas.

---

## ✅ PASSO 4: Configurar Supabase no Sistema

### 4.1 Inserir Credenciais Supabase no Banco

Execute este comando SQL diretamente no Database do Replit ou via API:

```sql
INSERT INTO app_settings (id, supabase_url, supabase_anon_key)
VALUES (
  1,
  'https://seu-projeto.supabase.co',
  'sua-chave-anon'
)
ON CONFLICT (id) DO UPDATE SET
  supabase_url = EXCLUDED.supabase_url,
  supabase_anon_key = EXCLUDED.supabase_anon_key;
```

**Ou** configure pelo painel do sistema em `/configuracoes` após o servidor estar rodando.

---

## ✅ PASSO 5: Iniciar o Servidor

### 5.1 Modo Desenvolvimento

```bash
npm run dev
```

O servidor iniciará em `http://localhost:5000` (Replit exibirá automaticamente no webview).

### 5.2 Verificar se o Servidor Está Rodando

Acesse qualquer uma destas URLs:
- `/` - Homepage de Formulários
- `/whatsapp` - Dashboard WhatsApp
- `/admin` - Criar Formulário

Se aparecer "Cannot connect to server", verifique os logs do workflow "Server".

---

## ✅ PASSO 6: 🔥 SINCRONIZAÇÃO CRÍTICA - Supabase → PostgreSQL

### 🎯 POR QUE ISSO É NECESSÁRIO?

O sistema usa **DOIS bancos de dados**:
1. **Supabase** - Armazena os formulários preenchidos pelos clientes
2. **PostgreSQL Local** - Armazena conversas WhatsApp + leads sincronizados

**Para que as etiquetas apareçam no WhatsApp Dashboard**, você PRECISA sincronizar os dados do Supabase para o PostgreSQL local!

### 6.1 Executar Sincronização Inicial

Após o servidor estar rodando, execute:

```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

**Ou** use a ferramenta **Shell** do Replit e execute o comando acima.

### 6.2 Verificar Sincronização

Você verá uma resposta JSON como:

```json
{
  "success": true,
  "message": "Sincronização Supabase → PostgreSQL concluída: 3 leads sincronizados, 0 erros",
  "synced": 3,
  "errors": 0,
  "details": [...]
}
```

### 6.3 Verificar Leads no Banco

```sql
SELECT nome, telefone_normalizado, form_status, qualification_status, formulario_concluido
FROM leads
WHERE formulario_concluido = true;
```

Você deve ver os clientes que completaram formulários no Supabase.

---

## ✅ PASSO 7: Verificar Etiquetas no WhatsApp Dashboard

### 7.1 Acessar WhatsApp Dashboard

Vá para `/whatsapp` no navegador.

### 7.2 Verificar Sistema de Etiquetas

As conversas devem mostrar etiquetas coloridas indicando o estágio de cada cliente:

| Etiqueta | Cor | Significado |
|----------|-----|-------------|
| ✅ **Aprovado** | Verde | Formulário completo + aprovado |
| ❌ **Não Aprovado** | Cinza | Formulário completo + reprovado |
| 📊 **Em Análise** | Azul | Formulário completo + pendente |
| ⏳ **Incompleto** | Laranja | Iniciou mas não terminou |
| 👀 **Visualizou** | Amarelo | Abriu mas não iniciou |
| 📧 **Aguardando** | Amarelo claro | Link enviado mas não abriu |
| ❓ **Não fez** | Cinza claro | Sem registro de formulário |

### 7.3 Atualização Automática

O sistema faz **polling automático a cada 10 segundos**. As etiquetas são atualizadas em tempo real conforme os clientes preenchem formulários.

---

## ✅ PASSO 8: Configurar Evolution API (Opcional - WhatsApp Real)

Se você quiser usar o WhatsApp **real** (não demo):

### 8.1 Acessar Configurações

Vá para `/whatsapp/settings`

### 8.2 Inserir Credenciais

Preencha:
- **Evolution API URL:** `https://sua-evolution-api.com`
- **API Key:** Sua chave de autenticação
- **Instance Name:** Nome da sua instância

### 8.3 Testar Conexão

Clique em **"Testar Conexão"** para verificar se as credenciais estão corretas.

---

## 🔍 TROUBLESHOOTING - Problemas Comuns

### ❌ Problema: Etiquetas não aparecem no WhatsApp

**Causa:** Dados do Supabase não sincronizados.

**Solução:**
```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

### ❌ Problema: "Cannot connect to database"

**Causa:** DATABASE_URL não configurada.

**Solução:** Crie um PostgreSQL database em **Tools → Database** no Replit.

### ❌ Problema: Servidor não inicia

**Causa:** Dependências não instaladas ou porta 5000 ocupada.

**Solução:**
```bash
npm install --legacy-peer-deps
npm run dev
```

### ❌ Problema: Formulários não aparecem

**Causa:** Supabase não configurado.

**Solução:** Configure `SUPABASE_URL` e `SUPABASE_ANON_KEY` em **Tools → Secrets**.

### ❌ Problema: "npm run db:push" falha

**Causa:** DATABASE_URL inválida ou banco não criado.

**Solução:** 
1. Verifique `env | grep DATABASE_URL`
2. Crie o banco em **Tools → Database**
3. Execute `npm run db:push` novamente

---

## 📋 CHECKLIST FINAL - Tudo Funcionando?

Antes de marcar o setup como completo, verifique:

- [ ] ✅ Dependências instaladas (`npm install`)
- [ ] ✅ DATABASE_URL configurada
- [ ] ✅ SUPABASE_URL e SUPABASE_ANON_KEY em Secrets
- [ ] ✅ Schema do banco sincronizado (`npm run db:push`)
- [ ] ✅ Servidor rodando em porta 5000 (`npm run dev`)
- [ ] ✅ Supabase configurado na tabela `app_settings`
- [ ] ✅ **Sincronização Supabase → PostgreSQL executada**
- [ ] ✅ Etiquetas aparecem no WhatsApp Dashboard (`/whatsapp`)
- [ ] ✅ Formulários acessíveis (`/`, `/admin`, `/formularios`)
- [ ] ✅ Evolution API configurada (opcional, para WhatsApp real)

---

## 🎯 COMANDOS RÁPIDOS - Cola de Referência

```bash
# 1. Instalar dependências
npm install --legacy-peer-deps

# 2. Sincronizar schema do banco
npm run db:push

# 3. Iniciar servidor
npm run dev

# 4. Sincronizar leads do Supabase (CRÍTICO!)
curl -X POST http://localhost:5000/api/leads/sync-from-supabase

# 5. Verificar variáveis de ambiente
env | grep DATABASE_URL
env | grep SUPABASE

# 6. Build para produção
npm run build
npm start
```

---

## 📚 Documentação Adicional

- **README.md** - Visão geral do projeto
- **SINCRONIZACAO_SUPABASE.md** - Detalhes técnicos da integração Supabase
- **replit.md** - Configurações específicas do Replit
- **CORRECAO_INTEGRACAO_FORMULARIOS_WHATSAPP.md** - Histórico de correções

---

## 🆘 Precisa de Ajuda?

Se algo não funcionar após seguir este guia:

1. Verifique os logs do workflow "Server" no Replit
2. Use a ferramenta **Database** para inspecionar as tabelas
3. Confirme que todos os Secrets estão configurados
4. Execute a sincronização Supabase novamente
5. Reinicie o workflow "Server"

**Lembre-se:** A sincronização Supabase → PostgreSQL é **OBRIGATÓRIA** após toda importação para que as etiquetas funcionem!
