# 🔄 Sincronização Supabase ↔ PostgreSQL

Documentação técnica completa do sistema de sincronização entre Supabase (formulários) e PostgreSQL local (WhatsApp + leads).

---

## 📌 Por Que Precisamos de 2 Bancos de Dados?

Este sistema utiliza uma arquitetura **Dual Database** por razões específicas:

### Supabase (Remoto)
- ✅ **Alta disponibilidade** - Formulários sempre acessíveis
- ✅ **Escalabilidade** - Suporta milhões de respostas
- ✅ **Backup automático** - Dados protegidos
- ✅ **API pronta** - Fácil integração com frontend

### PostgreSQL Local (Replit)
- ✅ **Baixa latência** - WhatsApp em tempo real
- ✅ **Controle total** - Gerenciamento direto dos dados
- ✅ **Sem custos extras** - Incluído no Replit
- ✅ **Integração local** - Rápido acesso aos leads

---

## 🏗️ Arquitetura da Sincronização

```
┌──────────────────────────────────────────────────────────────┐
│                     FLUXO COMPLETO                           │
└──────────────────────────────────────────────────────────────┘

1. CLIENTE PREENCHE FORMULÁRIO
   │
   ▼
┌─────────────────┐
│   SUPABASE      │  ← Formulário armazenado aqui
│                 │
│ Tabela:         │
│ form_submissions│
└────────┬────────┘
         │
         │ POST /api/leads/sync-from-supabase
         │
         ▼
┌─────────────────┐
│  SERVIDOR       │  ← Busca dados do Supabase
│  EXPRESS        │
│                 │
│ 1. GET /forms   │  Busca formulários
│ 2. GET /subm    │  Busca respostas
│ 3. Normaliza    │  Processa telefones
│ 4. Calcula      │  Determina status
│ 5. INSERT       │  Salva no PostgreSQL
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POSTGRESQL     │  ← Lead sincronizado aqui
│  (Replit)       │
│                 │
│ Tabela: leads   │
│ - nome          │
│ - telefone      │
│ - form_status   │
│ - qualification │
│ - pontuacao     │
└────────┬────────┘
         │
         │ GET /api/leads/status/:phone
         │ (Polling a cada 10s)
         │
         ▼
┌─────────────────┐
│  WHATSAPP       │  ← Etiquetas aparecem aqui
│  DASHBOARD      │
│                 │
│ 🏷️ Etiquetas:   │
│ ✅ Aprovado     │
│ ❌ Não Aprovado │
│ 📊 Em Análise   │
└─────────────────┘
```

---

## 🔧 Endpoint de Sincronização

### POST /api/leads/sync-from-supabase

**Localização:** `server/routes.ts`

**Descrição:** Sincroniza todos os leads do Supabase para o PostgreSQL local.

#### Como Funciona Internamente

```typescript
async function syncFromSupabase() {
  // 1. Buscar credenciais Supabase do banco local
  const settings = await db.query.appSettings.findFirst();
  
  // 2. Conectar ao Supabase
  const supabase = createClient(settings.supabaseUrl, settings.supabaseAnonKey);
  
  // 3. Buscar TODAS as respostas de formulários
  const { data: submissions } = await supabase
    .from('form_submissions')
    .select('*');
  
  // 4. Para cada resposta:
  for (const submission of submissions) {
    // 4.1 Normalizar telefone (+5531999999999)
    const normalizedPhone = normalizePhone(submission.contactPhone);
    
    // 4.2 Determinar status do formulário
    const formStatus = determineFormStatus(submission);
    
    // 4.3 Determinar status de qualificação
    const qualificationStatus = determineQualification(submission);
    
    // 4.4 Buscar lead existente no PostgreSQL
    const existingLead = await db.query.leads.findFirst({
      where: eq(leads.telefoneNormalizado, normalizedPhone)
    });
    
    // 4.5 Inserir ou atualizar
    if (existingLead) {
      await db.update(leads)
        .set({
          formStatus,
          qualificationStatus,
          pontuacao: submission.totalScore,
          formularioConcluido: true,
          updatedAt: new Date()
        })
        .where(eq(leads.id, existingLead.id));
    } else {
      await db.insert(leads).values({
        nome: submission.contactName,
        telefoneNormalizado: normalizedPhone,
        formStatus,
        qualificationStatus,
        pontuacao: submission.totalScore,
        formularioConcluido: true
      });
    }
  }
  
  return { synced: submissions.length };
}
```

#### Exemplo de Uso

```bash
# Via cURL
curl -X POST http://localhost:5000/api/leads/sync-from-supabase

# Resposta esperada:
{
  "success": true,
  "message": "Sincronização Supabase → PostgreSQL concluída: 3 leads sincronizados, 0 erros",
  "synced": 3,
  "errors": 0,
  "details": [
    {
      "submissionId": "644abd31-28c2-43a1-b2a9-5a97e49b46a3",
      "contactName": "Clara luisa Costa Viana",
      "contactPhone": "31991335259",
      "telefoneNormalizado": "+5531991335259",
      "success": true,
      "message": "Lead sincronizado com sucesso"
    }
  ]
}
```

---

## 📊 Lógica de Determinação de Status

### Form Status

O `form_status` indica em que estágio o cliente está:

```typescript
function determineFormStatus(submission) {
  if (!submission) return 'not_sent';          // ❓ Não fez
  if (!submission.createdAt) return 'sent';    // 📧 Aguardando
  if (!submission.startedAt) return 'opened';  // 👀 Visualizou
  if (!submission.completedAt) return 'started'; // ⏳ Incompleto
  return 'completed';                          // ✅ Completou
}
```

### Qualification Status

O `qualification_status` indica se o lead foi aprovado:

```typescript
function determineQualification(submission) {
  if (!submission.completedAt) return 'pending';  // Ainda não completou
  if (submission.passed) return 'approved';        // ✅ Aprovado
  return 'rejected';                               // ❌ Não Aprovado
}
```

### Combinação = Etiqueta

| form_status | qualification_status | Etiqueta Final |
|-------------|---------------------|----------------|
| `completed` | `approved` | ✅ **Aprovado** |
| `completed` | `rejected` | ❌ **Não Aprovado** |
| `completed` | `pending` | 📊 **Em Análise** |
| `started` | any | ⏳ **Incompleto** |
| `opened` | any | 👀 **Visualizou** |
| `sent` | any | 📧 **Aguardando** |
| `not_sent` | any | ❓ **Não fez** |

---

## 🔢 Normalização de Telefones

**Problema:** Telefones vêm em formatos diferentes:
- Supabase: `31991335259` (sem código do país)
- WhatsApp Evolution API: `553191335259` (sem 9º dígito)
- Esperado: `+5531991335259` (formato completo)

**Solução:** Função `normalizePhone()`

```typescript
function normalizePhone(phone: string): string {
  // Remove tudo exceto números
  let cleaned = phone.replace(/\D/g, '');
  
  // Se não tem código de país (+55), adiciona
  if (!cleaned.startsWith('55')) {
    cleaned = '55' + cleaned;
  }
  
  // Se tem 12 dígitos (falta o 9º dígito do celular)
  if (cleaned.length === 12) {
    const ddd = cleaned.substring(2, 4);
    const numero = cleaned.substring(4);
    cleaned = '55' + ddd + '9' + numero;
  }
  
  // Adiciona o +
  return '+' + cleaned;
}
```

**Exemplos:**

| Input | Output | Observação |
|-------|--------|------------|
| `31991335259` | `+5531991335259` | Adiciona +55 |
| `5531991335259` | `+5531991335259` | Adiciona + |
| `553191335259` | `+5531991335259` | Adiciona 9º dígito |
| `+5531991335259` | `+5531991335259` | Já está correto |

---

## 📱 Integração com WhatsApp Dashboard

### Polling Automático

O frontend faz polling a cada 10 segundos para buscar atualizações:

```typescript
// client/src/whatsapp-platform/hooks/useLeads.ts

useEffect(() => {
  const interval = setInterval(() => {
    // Busca status de cada lead
    leads.forEach(async (lead) => {
      const response = await fetch(`/api/leads/status/${lead.phone}`);
      const data = await response.json();
      
      if (data.exists) {
        updateLeadStatus(lead.id, data.lead);
      }
    });
  }, 10000); // 10 segundos
  
  return () => clearInterval(interval);
}, [leads]);
```

### Endpoint de Status

**GET /api/leads/status/:phone**

```typescript
app.get('/api/leads/status/:phone', async (req, res) => {
  const phone = normalizePhone(req.params.phone);
  
  const lead = await db.query.leads.findFirst({
    where: eq(leads.telefoneNormalizado, phone)
  });
  
  if (!lead) {
    return res.json({ success: true, exists: false });
  }
  
  res.json({
    success: true,
    exists: true,
    lead: {
      nome: lead.nome,
      formStatus: lead.formStatus,
      qualificationStatus: lead.qualificationStatus,
      pontuacao: lead.pontuacao,
      formularioConcluido: lead.formularioConcluido
    }
  });
});
```

---

## 🔄 Quando Executar a Sincronização?

### Obrigatório

Execute a sincronização nestes cenários:

1. **Após importar o projeto no Replit**
   - Dados antigos do Supabase precisam ser migrados

2. **Após adicionar/alterar Supabase URL/Key**
   - Conectando a novo banco Supabase

3. **Quando etiquetas não aparecem**
   - Leads não foram sincronizados ainda

### Opcional (mas recomendado)

- **Diariamente** - Para garantir consistência
- **Após muitas submissões** - Manter sincronização fresca
- **Antes de apresentar o sistema** - Garantir que tudo está atualizado

### Automático (Futuro)

Pode ser configurado para rodar automaticamente:

```typescript
// Exemplo: Sincronizar a cada 1 hora
setInterval(async () => {
  await syncFromSupabase();
  console.log('✅ Sincronização automática concluída');
}, 3600000); // 1 hora
```

---

## 🛠️ Troubleshooting

### Erro: "Supabase credentials not configured"

**Causa:** Credenciais não estão no banco PostgreSQL local.

**Solução:**

```sql
INSERT INTO app_settings (id, supabase_url, supabase_anon_key)
VALUES (
  1,
  'https://seu-projeto.supabase.co',
  'sua-chave-anon'
);
```

Ou configure em `/configuracoes` no frontend.

### Erro: "No leads found to sync"

**Causa:** Não há respostas de formulários no Supabase.

**Solução:** Preencha pelo menos um formulário no Supabase primeiro.

### Erro: "Phone normalization failed"

**Causa:** Telefone em formato inválido.

**Solução:** Verifique se o telefone tem pelo menos 10 dígitos.

### Etiquetas não atualizam

**Causa:** Polling não está funcionando ou sincronização não foi executada.

**Solução:**

```bash
# 1. Execute a sincronização
curl -X POST http://localhost:5000/api/leads/sync-from-supabase

# 2. Verifique se os leads foram criados
SELECT * FROM leads WHERE formulario_concluido = true;

# 3. Recarregue o WhatsApp Dashboard
```

---

## 📋 Checklist de Sincronização

Antes de considerar a sincronização completa, verifique:

- [ ] Supabase configurado (`SUPABASE_URL` e `SUPABASE_ANON_KEY`)
- [ ] Credenciais salvas na tabela `app_settings`
- [ ] Servidor rodando (`npm run dev`)
- [ ] Endpoint `/api/leads/sync-from-supabase` executado
- [ ] Resposta JSON com `synced > 0`
- [ ] Leads visíveis no PostgreSQL (`SELECT * FROM leads`)
- [ ] Etiquetas aparecem no WhatsApp Dashboard (`/whatsapp`)
- [ ] Polling funcionando (atualização a cada 10s)

---

## 📊 Monitoramento

### Logs Úteis

O servidor registra logs detalhados:

```bash
# Sincronização iniciada
🔄 Iniciando sincronização Supabase → PostgreSQL...

# Buscando dados
📡 Buscando submissões do Supabase...

# Processando leads
🔍 Processando lead: Clara luisa Costa Viana (+5531991335259)
✅ Lead sincronizado com sucesso

# Sincronização completa
✅ Sincronização concluída: 3 leads sincronizados, 0 erros
```

### SQL para Verificar Sincronização

```sql
-- Ver todos os leads sincronizados
SELECT 
  nome,
  telefone_normalizado,
  form_status,
  qualification_status,
  pontuacao,
  formulario_concluido,
  updated_at
FROM leads
WHERE formulario_concluido = true
ORDER BY updated_at DESC;

-- Contar leads por status
SELECT 
  qualification_status,
  COUNT(*) as total
FROM leads
WHERE formulario_concluido = true
GROUP BY qualification_status;

-- Ver leads sincronizados hoje
SELECT *
FROM leads
WHERE formulario_concluido = true
  AND updated_at >= CURRENT_DATE;
```

---

## 🔐 Segurança

### Proteções Implementadas

1. **Validação de credenciais**
   - Supabase URL e Key são validados antes de usar

2. **Normalização de dados**
   - Telefones são sanitizados e normalizados

3. **Transações seguras**
   - Drizzle ORM previne SQL injection

4. **Logs sem dados sensíveis**
   - Logs não expõem credenciais ou dados pessoais completos

---

## 🚀 Próximas Melhorias

Funcionalidades futuras planejadas:

1. **Sincronização bidirecional**
   - Atualizar Supabase quando status mudar no PostgreSQL

2. **Webhooks**
   - Sincronização automática ao receber nova submissão

3. **Cache inteligente**
   - Reduzir chamadas ao Supabase

4. **Retry automático**
   - Tentar novamente em caso de falha

5. **Dashboard de sincronização**
   - Interface visual para monitorar sincronizações

---

## 📚 Referências

- **Código da sincronização:** `server/routes.ts` (POST /api/leads/sync)
- **Schema dos leads:** `shared/schema.ts` (tabela `leads`)
- **Normalização de telefone:** `server/utils/phone.ts`
- **Frontend polling:** `client/src/whatsapp-platform/hooks/useLeads.ts`
- **Supabase Client:** `client/src/integrations/supabase/client.ts`

---

**Documentação atualizada em:** 27 de outubro de 2025  
**Versão do sistema:** 2.1.0
