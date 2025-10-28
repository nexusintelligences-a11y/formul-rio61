# 🚀 SETUP PÓS-IMPORTAÇÃO - GUIA OBRIGATÓRIO

**⚠️ LEIA ISSO ANTES DE FAZER QUALQUER COISA!**

Este guia garante que a plataforma dual (Formulários + WhatsApp) funcione **perfeitamente** após importação do GitHub.

---

## 🔴 PROBLEMA COMUM: Por que a plataforma não aparece completa?

### Causa Raiz

O projeto tem **DUAS estruturas de pastas**:

```
📁 ESTRUTURA CORRETA (Plataforma COMPLETA):
├── client/          ✅ Frontend completo (Formulários + WhatsApp)  
├── shared/          ✅ Schema completo (8 tabelas)
└── server/          ✅ Backend Express

📁 ESTRUTURA LEGACY (Apenas WhatsApp):
├── client_whatsapp/ ❌ Apenas dashboard WhatsApp
├── shared_whatsapp/ ❌ Schema básico WhatsApp
└── server_whatsapp/ ❌ Backend básico
```

**Se `vite.config.ts` estiver apontando para `client_whatsapp/`**, você verá APENAS o WhatsApp!

---

## ✅ SOLUÇÃO AUTOMÁTICA (RECOMENDADO)

### Opção 1: Script Automático

```bash
./setup-post-import.sh
```

Este script:
- ✅ Verifica e corrige `vite.config.ts`
- ✅ Verifica e corrige `drizzle.config.ts`
- ✅ Instala dependências
- ✅ Sincroniza database schema
- ✅ Inicializa etiquetas WhatsApp automaticamente

---

## 🔧 SOLUÇÃO MANUAL (Se o script falhar)

### Passo 1: Verificar e Corrigir Configs

#### 1.1 Verificar `vite.config.ts`

Abra o arquivo e verifique se as linhas 19-24 estão assim:

```typescript
resolve: {
  alias: {
    "@": path.resolve(__dirname, "./client/src"),        // ✅ CORRETO
    "@shared": path.resolve(__dirname, "./shared"),      // ✅ CORRETO
    "@assets": path.resolve(__dirname, "./attached_assets"),
  },
},
root: path.resolve(__dirname, "./client"),               // ✅ CORRETO
```

❌ **ERRADO** (se estiver assim, CORRIJA):
```typescript
"@": path.resolve(__dirname, "./client_whatsapp/src"),  // ❌ ERRADO!
"@shared": path.resolve(__dirname, "./shared_whatsapp"), // ❌ ERRADO!
root: path.resolve(__dirname, "./client_whatsapp"),      // ❌ ERRADO!
```

#### 1.2 Verificar `drizzle.config.ts`

Linha 12 deve estar:
```typescript
schema: "./shared/schema.ts",  // ✅ CORRETO
```

❌ **ERRADO**:
```typescript
schema: "./shared_whatsapp/schema.ts",  // ❌ ERRADO!
```

### Passo 2: Instalar Dependências

```bash
npm install --legacy-peer-deps
```

### Passo 3: Sincronizar Database

```bash
npm run db:push
```

### Passo 4: Inicializar Etiquetas WhatsApp

```bash
# Inicie o servidor
npm run dev

# Em outro terminal, inicialize as etiquetas
curl -X POST http://localhost:5000/api/whatsapp/labels/reset
```

---

## 📋 CHECKLIST DE VERIFICAÇÃO

Após o setup, verifique:

- [ ] `vite.config.ts` aponta para `./client/` (não `client_whatsapp`)
- [ ] `drizzle.config.ts` aponta para `./shared/schema.ts` (não `shared_whatsapp`)
- [ ] Dependências instaladas (557 packages)
- [ ] Database schema sincronizado
- [ ] Servidor rodando em http://localhost:5000
- [ ] Homepage mostra "Sistema de Qualificação de Leads" (não só WhatsApp)
- [ ] Menu lateral tem: Início, Criar formulário, Ver formulários, Dashboard, Configurações
- [ ] Botões no topo: 📋 Formulário e 💬 WhatsApp
- [ ] `/whatsapp/settings` mostra seção "Etiquetas Personalizadas" com 4 etiquetas

---

## 🏷️ Como Saber se as Etiquetas Foram Criadas?

### Teste via API:

```bash
curl http://localhost:5000/api/whatsapp/labels
```

**Resposta esperada** (deve retornar 4 etiquetas):
```json
[
  {
    "id": "...",
    "nome": "Formulário não enviado",
    "cor": "hsl(210, 40%, 50%)",
    "formStatus": "not_sent",
    ...
  },
  {
    "nome": "Formulário incompleto",
    "cor": "hsl(39, 100%, 50%)",
    "formStatus": "incomplete",
    ...
  },
  {
    "nome": "Formulário aprovado",
    "cor": "hsl(142, 71%, 45%)",
    "formStatus": "completed",
    "qualificationStatus": "approved",
    ...
  },
  {
    "nome": "Formulário reprovado",
    "cor": "hsl(0, 84%, 60%)",
    "formStatus": "completed",
    "qualificationStatus": "rejected",
    ...
  }
]
```

Se retornar `[]` (vazio), execute:
```bash
curl -X POST http://localhost:5000/api/whatsapp/labels/reset
```

---

## 🎯 Rotas Para Testar

Após o setup, teste todas essas URLs:

| Rota | O Que Deve Aparecer |
|------|---------------------|
| `/` | Homepage "Sistema de Qualificação de Leads" |
| `/admin` | Página de criar formulário |
| `/admin/formularios` | Lista de formulários |
| `/admin/dashboard` | Analytics e relatórios |
| `/whatsapp` | Dashboard WhatsApp com conversas |
| `/whatsapp/settings` | Configurações Evolution API + Etiquetas |
| `/configuracoes` | Configurações Supabase |

---

## 🐛 Troubleshooting

### Problema: Apenas WhatsApp aparece, sem formulários

**Causa**: `vite.config.ts` está apontando para `client_whatsapp/`

**Solução**:
```bash
# Editar vite.config.ts manualmente OU
./setup-post-import.sh
```

### Problema: Etiquetas não aparecem em /whatsapp/settings

**Causa**: Etiquetas não foram inicializadas

**Solução**:
```bash
curl -X POST http://localhost:5000/api/whatsapp/labels/reset
```

### Problema: Database não conecta

**Causa**: DATABASE_URL não existe

**Solução**: Vá em **Tools → Database** no Replit e crie o banco

### Problema: Erro ao instalar dependências

**Solução**:
```bash
npm install --legacy-peer-deps --force
```

---

## 📚 Documentação Adicional

- **README.md** - Visão geral completa do sistema
- **replit.md** - Configurações específicas do Replit
- **SISTEMA_ETIQUETAS_PERSONALIZADAS.md** - Como usar etiquetas
- **SINCRONIZACAO_SUPABASE.md** - Sincronização de dados

---

## ✅ Como Saber se Está Tudo OK?

Execute este comando:

```bash
echo "Testando rotas..." && \
curl -s -o /dev/null -w "Homepage: %{http_code}\n" http://localhost:5000/ && \
curl -s -o /dev/null -w "Admin: %{http_code}\n" http://localhost:5000/admin && \
curl -s -o /dev/null -w "WhatsApp: %{http_code}\n" http://localhost:5000/whatsapp && \
curl -s -o /dev/null -w "Settings: %{http_code}\n" http://localhost:5000/whatsapp/settings
```

**Resultado esperado**:
```
Homepage: 200
Admin: 200
WhatsApp: 200
Settings: 200
```

Se todos retornarem `200`, **ESTÁ TUDO PERFEITO! 🎉**

---

## 🚀 Pronto para Produção?

Após o setup funcionar localmente:

1. Configure Supabase secrets (opcional):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`

2. Configure Evolution API (opcional):
   - Acesse `/whatsapp/settings`
   - Preencha URL, API Key, Instância

3. Publish no Replit (já configurado para autoscale)

---

**Última atualização**: 27 de outubro de 2025
**Versão**: 2.2.0 - Setup pós-importação automatizado
