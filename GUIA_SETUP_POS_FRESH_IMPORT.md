# 🚀 Guia de Setup Após Fresh Import (Exportar/Importar ZIP)

## 📌 Problema

Quando você:
1. Baixa o projeto como ZIP do Replit
2. Importa novamente em um novo Repl
3. O **PostgreSQL vem ZERADO** (sem dados)
4. As etiquetas WhatsApp não aparecem porque a sincronização não roda

## ✅ Solução Implementada

O código agora usa **Secrets do Replit** (variáveis de ambiente) em vez de depender do banco de dados.

**Benefícios:**
- ✅ **Portátil** - Funciona após fresh import
- ✅ **Seguro** - Credenciais não ficam no código
- ✅ **Automático** - Basta configurar uma vez

---

## 🎯 Setup em 3 Passos Simples

### Passo 1: Configure os Secrets do Replit

1. Abra **Tools → Secrets** no Replit
2. Adicione 2 Secrets:

```
SUPABASE_URL = https://seu-projeto.supabase.co
SUPABASE_ANON_KEY = eyJhbGci...sua-chave-anon-aqui
```

**Como obter as credenciais:**
- Acesse seu projeto no [Supabase](https://supabase.com)
- Vá em **Settings → API**
- Copie **Project URL** → Use como `SUPABASE_URL`
- Copie **anon/public key** → Use como `SUPABASE_ANON_KEY`

### Passo 2: Reinicie o Servidor

Após configurar os Secrets, reinicie o workflow "Server" (ou apenas aguarde o auto-restart).

### Passo 3: Verifique os Logs

Você deve ver nos logs:

```
✅ Server is ready!
✓ Etiquetas WhatsApp já existem
🔄 Verificando sincronização automática do Supabase...
📡 Supabase configurado via environment variables (Secrets) - executando sincronização automática...
📡 Usando credenciais Supabase de: Secrets
✅ Sincronização automática concluída: 3 leads sincronizados
```

**Pronto!** 🎉 As etiquetas vão aparecer automaticamente no WhatsApp Dashboard.

---

## 📊 Como o Sistema Prioriza as Credenciais

O servidor usa esta ordem de prioridade:

```
1. PRIORIDADE 1: Secrets (Variáveis de Ambiente)
   ✅ SUPABASE_URL
   ✅ SUPABASE_ANON_KEY
   
2. PRIORIDADE 2: Banco de Dados (app_settings)
   (Usado apenas se Secrets não existirem)
```

### Vantagens de Usar Secrets

| Aspecto | Secrets | Banco de Dados |
|---------|---------|----------------|
| **Portabilidade** | ✅ Funciona após fresh import | ❌ Perde ao exportar ZIP |
| **Segurança** | ✅ Não fica no código | ⚠️ Fica no banco |
| **Setup** | ✅ Configure uma vez | ❌ Precisa reconfigurar |
| **Replit Deploy** | ✅ Usa Secrets automaticamente | ❌ Precisa configurar manualmente |

---

## 🔍 Troubleshooting

### 1. Logs Mostram: "Supabase não configurado"

**Mensagem completa:**
```
ℹ️  Supabase não configurado - sincronização automática desabilitada
   💡 Configure em Tools → Secrets:
      SUPABASE_URL=https://seu-projeto.supabase.co
      SUPABASE_ANON_KEY=sua-chave-anon
```

**Solução:**
- Configure os 2 Secrets em **Tools → Secrets**
- Reinicie o servidor

### 2. Etiquetas Não Aparecem

**Verifique:**
1. ✅ Secrets configurados corretamente?
2. ✅ Servidor reiniciou após configurar Secrets?
3. ✅ Logs mostram "Sincronização automática concluída"?
4. ✅ Aguarde 10 segundos (polling automático)

**Solução:**
```bash
# Força sincronização manual
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

### 3. Erro: "Supabase não configurado" Mesmo Com Secrets

**Causas:**
- Secrets com nome errado (verifique maiúsculas/minúsculas)
- Servidor não reiniciou após adicionar Secrets
- Credenciais inválidas

**Solução:**
1. Verifique os nomes exatos:
   - `SUPABASE_URL` (tudo maiúsculo)
   - `SUPABASE_ANON_KEY` (tudo maiúsculo)
2. Reinicie o servidor manualmente
3. Verifique se as credenciais estão corretas no Supabase

### 4. Logs Mostram: "Usando credenciais de: database"

**Isso significa:**
- Secrets NÃO estão configurados
- Sistema está usando banco de dados (backwards compatibility)

**Nota:** Funciona, mas **não é portátil**. Após fresh import, você terá que configurar novamente.

**Solução recomendada:**
- Configure Secrets conforme Passo 1
- Remova configurações antigas de `/configuracoes` (opcional)

---

## 📝 Checklist de Setup Pós Fresh Import

Execute esta checklist após cada fresh import:

- [ ] **1. Database**
  - [ ] PostgreSQL provisionado automaticamente pelo Replit
  - [ ] Executar `npm run db:push` (sincroniza schema)

- [ ] **2. Secrets** ⭐ CRÍTICO
  - [ ] Adicionar `SUPABASE_URL` em Tools → Secrets
  - [ ] Adicionar `SUPABASE_ANON_KEY` em Tools → Secrets

- [ ] **3. Workflow**
  - [ ] Reiniciar servidor (ou aguardar auto-restart)
  - [ ] Verificar logs: "Sincronização automática concluída"

- [ ] **4. Verificação**
  - [ ] Acessar `/whatsapp`
  - [ ] Etiquetas coloridas aparecem (vermelho, azul, etc)
  - [ ] Polling funcionando (atualização a cada 10s)

---

## 🎬 Exemplo Completo de Fresh Import

### Cenário: Você baixou o ZIP e importou novamente

**1. Primeiro startup (SEM Secrets):**
```
✅ Server is ready!
✓ Etiquetas WhatsApp já existem
🔄 Verificando sincronização automática do Supabase...
ℹ️  Supabase não configurado - sincronização automática desabilitada
   💡 Configure em Tools → Secrets:
      SUPABASE_URL=https://seu-projeto.supabase.co
      SUPABASE_ANON_KEY=sua-chave-anon
```

**2. Você configura os Secrets:**
```
Tools → Secrets → Add Secret
Name: SUPABASE_URL
Value: https://axrvyrpefpntacuibyds.supabase.co

Add Another Secret
Name: SUPABASE_ANON_KEY
Value: eyJhbGci...
```

**3. Reinicia o servidor:**
```
✅ Server is ready!
✓ Etiquetas WhatsApp já existem
🔄 Verificando sincronização automática do Supabase...
📡 Supabase configurado via environment variables (Secrets) - executando sincronização automática...
📡 Usando credenciais Supabase de: Secrets
📡 Buscando submissions do Supabase...
📊 Total de submissions encontradas no Supabase: 3
✅ Lead atualizado: Clara luisa Costa Viana
✅ Lead atualizado: Gabriel Emerick
✅ Novo lead criado: teste
✅ Sincronização automática concluída: 3 leads sincronizados
```

**4. Acessa /whatsapp:**
- ✅ Etiquetas vermelhas "Formulário reprovado" aparecendo
- ✅ Etiquetas azuis "Formulário não enviado" aparecendo
- ✅ Tudo funcionando perfeitamente!

---

## 🚀 Resumo

**Antes (com banco de dados):**
- ❌ Fresh import → PostgreSQL zerado
- ❌ Sincronização não roda (sem credenciais)
- ❌ Precisa reconfigurar manualmente

**Depois (com Secrets):**
- ✅ Fresh import → Configure Secrets UMA VEZ
- ✅ Sincronização automática funciona
- ✅ Portátil para qualquer Repl

---

## 🔐 Segurança

**Secrets são seguros:**
- ✅ Não aparecem no código fonte
- ✅ Não vão no ZIP quando exporta
- ✅ Não ficam no Git
- ✅ Protegidos pelo Replit

**Boas práticas:**
- ✅ Use Secrets para credenciais
- ✅ Nunca commite credenciais no código
- ✅ Rotacione chaves periodicamente

---

## 📚 Documentação Relacionada

- **SINCRONIZACAO_AUTOMATICA.md** - Como funciona a sincronização automática
- **SINCRONIZACAO_SUPABASE.md** - Detalhes técnicos da sincronização
- **README.md** - Documentação geral do projeto
- **replit.md** - Status atual e configurações

---

**Implementado em:** 28 de outubro de 2025  
**Versão:** 2.2.0 - Suporte a Secrets do Replit  
**Arquivos modificados:**
- `server/index.ts` (linhas 119-160)
- `server/routes.ts` (linhas 1821-1843)

---

## 💡 Dica Pro

Após configurar os Secrets uma vez, você pode:
1. Fazer quantos fresh imports quiser
2. Clonar o projeto para outros Repls
3. Fazer deploy sem preocupações

**Basta garantir que os Secrets estejam configurados no novo Repl!** 🎉
