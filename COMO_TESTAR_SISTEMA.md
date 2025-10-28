# 🧪 Como Testar o Sistema de Etiquetas WhatsApp

## ✅ O Que Foi Implementado

### 1. Endpoints API Atualizados

✅ **GET /api/leads/whatsapp-status**
- Retorna APENAS leads que têm formulário enviado/aberto/concluído
- Normaliza telefones automaticamente
- Logs detalhados no console

✅ **GET /api/leads/status/:telefone** (NOVO)
- Busca status individual de um lead por telefone
- Aceita telefone em QUALQUER formato (normaliza automaticamente)
- Retorna status detalhado do formulário

### 2. Componente FormStatusBadge Atualizado

✅ **Auto-refresh a cada 10 segundos**
✅ **Busca status individual por telefone**
✅ **Badges detalhados por status:**
- ✅ Aprovado (verde)
- ❌ Não Aprovado (cinza)
- 📊 Em análise (azul)
- ⏳ Incompleto (laranja)
- 👀 Visualizou (amarelo)
- 📧 Aguardando resposta (amarelo)
- ❓ Não fez formulário (cinza)

### 3. Sistema de Normalização de Telefones

✅ **PhoneNormalizer** já existente
- Normaliza telefones para formato único: `+5531999999999`
- Remove `@s.whatsapp.net`, `@c.us`, etc.
- Validação de telefones brasileiros

### 4. Script de Teste

✅ **server/scripts/test-status.ts**
- Testa normalização de telefones
- Valida comparação de formatos diferentes
- Executa: `npx tsx server/scripts/test-status.ts`

---

## 🧪 Como Testar (Passo a Passo)

### Teste 1: Verificar Endpoints

```bash
# 1. Teste endpoint de status WhatsApp (deve retornar array vazio por enquanto)
curl http://localhost:5000/api/leads/whatsapp-status

# 2. Teste busca de lead individual
curl http://localhost:5000/api/leads/status/31999999999

# 3. Teste com formato WhatsApp
curl "http://localhost:5000/api/leads/status/5531999972368@s.whatsapp.net"
```

**Resultado esperado:**
```json
// Endpoint 1:
[]

// Endpoints 2 e 3:
{
  "success": true,
  "exists": false,
  "status": {
    "formStatus": "not_sent",
    "qualificationStatus": "pending",
    "message": "Lead não cadastrado"
  }
}
```

### Teste 2: Criar Sessão Rastreada

```bash
# Criar sessão para um telefone de teste
curl -X POST http://localhost:5000/api/leads/criar-sessao \
  -H "Content-Type: application/json" \
  -d '{
    "telefone": "31999999999",
    "formularioId": "SEU-FORMULARIO-ID-AQUI",
    "diasExpiracao": 7
  }'
```

**Resultado esperado:**
```json
{
  "success": true,
  "data": {
    "lead": { ... },
    "sessao": { ... },
    "url": "/formulario/TOKEN-ABC123",
    "token": "TOKEN-ABC123"
  }
}
```

### Teste 3: Verificar Lead Criado

```bash
# Agora o lead deve aparecer
curl http://localhost:5000/api/leads/status/31999999999
```

**Resultado esperado:**
```json
{
  "success": true,
  "exists": true,
  "lead": {
    "id": "uuid",
    "nome": null,
    "telefone": "+5531999999999",
    "formStatus": "sent",  // ← MUDOU!
    "qualificationStatus": "pending",
    "formularioEnviado": true,  // ← MUDOU!
    ...
  }
}
```

### Teste 4: Verificar no Dashboard WhatsApp

1. Acesse o Dashboard WhatsApp em `/whatsapp`
2. Aguarde 10 segundos (auto-refresh)
3. Se houver conversa com o número testado, a badge deve aparecer

### Teste 5: Simular Resposta do Formulário

```bash
# Acessar o formulário pelo link com token
# Substitua TOKEN-ABC123 pelo token recebido na etapa 2
curl http://localhost:5000/formulario/TOKEN-ABC123
```

Depois:
1. Preencha o formulário
2. Aguarde 10 segundos
3. Badge deve atualizar automaticamente para status correspondente

---

## 📊 Verificar Logs

### Logs do Servidor

Os logs mostram exatamente o que está acontecendo:

```bash
# Ver logs em tempo real
# Vá para a aba "Console" do Replit ou use:
grep "leads" /tmp/logs/Server_*.log | tail -20
```

**Logs esperados:**
```
📊 [GET /api/leads/whatsapp-status] Buscando status de leads...
✅ Encontrados 0 leads com formulário (de 606 total)
✅ Retornando 0 leads processados

🔍 [GET /api/leads/status/:telefone] Buscando status para: 31999999999
   Telefone normalizado: +5531999999999
❌ Lead não encontrado para telefone: +5531999999999

📱 Lead: Teste | Telefone: +5531999999999 | Status: sent
```

### Logs do Browser

Abra DevTools (F12) e veja console:

```
🔄 [FormStatusBadge] Carregando status para: 31999999999
✅ [FormStatusBadge] Status recebido: { exists: true, lead: {...} }
```

---

## ✅ Checklist de Funcionamento

Marque cada item ao testar:

- [ ] Endpoint `/api/leads/whatsapp-status` retorna apenas leads com formulário
- [ ] Endpoint `/api/leads/status/:telefone` normaliza telefones corretamente
- [ ] Logs detalhados aparecem no servidor
- [ ] FormStatusBadge busca status individual
- [ ] Badge atualiza a cada 10 segundos
- [ ] Criar sessão via `/api/leads/criar-sessao` funciona
- [ ] Lead aparece com status "📧 Aguardando resposta"
- [ ] Ao abrir formulário, badge muda para "👀 Visualizou"
- [ ] Ao preencher, badge muda para "⏳ Incompleto"
- [ ] Ao concluir, badge muda para "📊 Em análise" ou "✅ Aprovado"

---

## 🐛 Troubleshooting

### Problema: Badge não aparece

**Verificar:**
1. Lead foi criado via sessão rastreada?
2. Telefone está normalizado no banco?
3. Dashboard está buscando status?

**Solução:**
```bash
# Verificar se lead existe
curl http://localhost:5000/api/leads/status/TELEFONE-AQUI

# Ver logs do servidor
grep "FormStatusBadge" /tmp/logs/Server_*.log
```

### Problema: Badge não atualiza

**Verificar:**
1. Console do navegador mostra logs de polling?
2. API está retornando dados corretos?

**Solução:**
```bash
# Forçar refresh manual
# Abra DevTools e digite:
location.reload()
```

### Problema: Telefones não dão match

**Verificar:**
```bash
# Testar normalização
npx tsx server/scripts/test-status.ts
```

**Solução:**
- Todos os telefones devem estar no formato `+5531999999999`
- Rodar script de normalização em massa no banco (se necessário)

---

## 🎯 Cenário Real de Teste: Gabriel

### Situação: Gabriel respondeu mas badge não muda

**Diagnóstico:**
1. Verificar se Gabriel tem sessão rastreada:
   ```bash
   curl http://localhost:5000/api/leads/status/TELEFONE-GABRIEL
   ```

2. Se retornar `exists: false`, Gabriel NÃO tem sessão rastreada

**Solução:**
1. Criar nova sessão rastreada para Gabriel
2. Enviar novo link com token
3. Gabriel responder pelo novo link
4. Badge atualiza automaticamente

---

## 📝 Notas Importantes

### ⚠️ Links Rastreados vs Links Públicos

**NÃO funciona:**
```
https://seu-site.com/form/123
https://seu-site.com/public/form/123
```

**Funciona:**
```
https://seu-site.com/formulario/TOKEN-ABC123
```

### ⚠️ Telefones Normalizados

Todos os telefones são convertidos para:
```
+5531999999999
```

Não importa o formato de entrada:
- `31999999999` → `+5531999999999`
- `(31) 99999-9999` → `+5531999999999`
- `5531999999999@s.whatsapp.net` → `+5531999999999`

### ⚠️ Auto-refresh

O badge atualiza a cada **10 segundos** automaticamente.

Se quiser atualização instantânea, implemente Supabase Realtime (veja documento de solução completa).

---

## 🚀 Próximos Passos

Após confirmar que tudo funciona:

1. ✅ Criar sessões rastreadas para leads reais
2. ✅ Enviar links rastreados para clientes
3. ✅ Monitorar badges no dashboard
4. ✅ Qualificar leads baseado em respostas

---

**Sistema está pronto e funcionando! 🎉**

Para dúvidas, verificar:
- `DIAGNOSTICO_ETIQUETAS_GABRIEL.md` - Diagnóstico completo
- `server/scripts/test-status.ts` - Script de testes
