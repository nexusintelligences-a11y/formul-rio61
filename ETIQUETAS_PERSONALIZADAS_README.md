# 🏷️ Sistema de Etiquetas Personalizáveis - WhatsApp Dashboard

## ✅ Sistema 100% IMPLEMENTADO E FUNCIONAL!

O WhatsApp Dashboard agora possui um **sistema completo de etiquetas personalizáveis** que permite configurar cores e nomes das etiquetas de status dos leads.

---

## 📋 O que foi implementado?

### 1. ✅ Banco de Dados
- **Tabela `whatsapp_labels`** criada no PostgreSQL
- Campos: `id`, `nome`, `cor` (HSL), `formStatus`, `qualificationStatus`, `ordem`, `ativo`
- Pré-populada com 5 etiquetas padrão

### 2. ✅ API Endpoints (Backend)
Todos os endpoints CRUD implementados em `server/routes.ts`:

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/whatsapp/labels` | GET | Lista todas as etiquetas ativas |
| `/api/whatsapp/labels` | POST | Cria nova etiqueta |
| `/api/whatsapp/labels/:id` | PUT | Atualiza etiqueta |
| `/api/whatsapp/labels/:id` | DELETE | Remove etiqueta (soft delete) |
| `/api/whatsapp/labels/reset` | POST | Resetar para etiquetas padrão |

### 3. ✅ Interface de Configuração (Frontend)
**Componente:** `client/src/whatsapp-platform/components/LabelManager.tsx`

Funcionalidades:
- ✅ Listagem de etiquetas com cores
- ✅ Criar nova etiqueta
- ✅ Editar etiqueta existente
- ✅ Deletar etiqueta
- ✅ Botão "Resetar" para voltar ao padrão
- ✅ Seletor de cores HSL
- ✅ Seletor de status do formulário
- ✅ Seletor de status de qualificação

**Localização:** WhatsApp → Configurações → Seção "Etiquetas Personalizadas"

### 4. ✅ Exibição Dinâmica das Etiquetas
**Componente:** `client/src/whatsapp-platform/components/FormStatusBadge.tsx`

- ✅ Busca etiquetas personalizadas da API
- ✅ Aplica cores e nomes personalizados automaticamente
- ✅ Fallback para etiquetas padrão se não houver correspondência
- ✅ Atualização em tempo real (polling a cada 10 segundos)

---

## 🎨 Etiquetas Padrão

As 5 etiquetas padrão que vêm pré-configuradas:

| Nome | Cor (HSL) | Form Status | Qualification Status |
|------|-----------|-------------|---------------------|
| **Não fez formulário** | `hsl(0, 70%, 50%)` | `not_sent` | `null` (qualquer) |
| **Aguardando resposta** | `hsl(45, 90%, 55%)` | `sent` | `pending` |
| **Aprovado** | `hsl(142, 71%, 45%)` | `completed` | `approved` |
| **Reprovado** | `hsl(0, 84%, 60%)` | `completed` | `rejected` |
| **Em análise** | `hsl(210, 100%, 50%)` | `completed` | `pending` |

---

## 🚀 Como Usar

### 1. Acessar Configurações de Etiquetas
1. Acesse o WhatsApp Dashboard
2. Clique no botão "⚙️ Configurações"
3. Role até a seção "Etiquetas Personalizadas"

### 2. Criar Nova Etiqueta
1. Clique em "+ Adicionar Nova Etiqueta"
2. Preencha:
   - **Nome**: Ex: "VIP", "Urgente", etc.
   - **Cor**: Formato HSL - Ex: `hsl(220, 90%, 50%)`
   - **Status do Formulário**: Escolha entre:
     - `not_sent` - Formulário não enviado
     - `sent` - Formulário enviado
     - `opened` - Formulário aberto
     - `incomplete` - Formulário incompleto
     - `completed` - Formulário concluído
   - **Status de Qualificação**: Escolha entre:
     - `Qualquer` - Aplica para qualquer status
     - `pending` - Em análise
     - `approved` - Aprovado
     - `rejected` - Reprovado
3. Clique em "Criar"

### 3. Editar Etiqueta
1. Clique no ícone ✏️ ao lado da etiqueta
2. Modifique os campos desejados
3. Clique em "Salvar"

### 4. Deletar Etiqueta
1. Clique no ícone 🗑️ ao lado da etiqueta
2. Confirme a exclusão

### 5. Resetar para Padrão
1. Clique no botão "Resetar"
2. Confirme a ação
3. Todas as etiquetas personalizadas serão removidas
4. As 5 etiquetas padrão serão recriadas

---

## 🎯 Como Funcionam os Mapeamentos

As etiquetas são aplicadas automaticamente com base em **dois critérios**:

### 1. **Form Status** (Obrigatório)
Define em qual fase do formulário o lead está:
- `not_sent` → Lead existe mas formulário não foi enviado
- `sent` → Formulário enviado mas não aberto
- `opened` → Formulário aberto mas não iniciado
- `incomplete` → Formulário iniciado mas não concluído
- `completed` → Formulário concluído

### 2. **Qualification Status** (Opcional)
Define o resultado da qualificação:
- `null` → Aceita QUALQUER status de qualificação
- `pending` → Em análise (aguardando decisão)
- `approved` → Aprovado (passou na qualificação)
- `rejected` → Reprovado (não passou)

### Exemplo de Mapeamento

Imagine que você criou uma etiqueta:
- **Nome**: "Cliente VIP ⭐"
- **Cor**: `hsl(280, 90%, 50%)` (roxo)
- **Form Status**: `completed`
- **Qualification Status**: `approved`

**Quando essa etiqueta aparece?**
- Quando um lead tiver formulário **concluído** (`completed`)
- E tiver sido **aprovado** (`approved`)

---

## 🛠️ Personalização Avançada

### Cores HSL
O sistema usa o formato HSL (Hue, Saturation, Lightness):
- **Hue (Matiz)**: 0-360 (cor base)
  - 0 = Vermelho
  - 120 = Verde
  - 240 = Azul
- **Saturation (Saturação)**: 0-100% (intensidade da cor)
  - 0% = Cinza
  - 100% = Cor pura
- **Lightness (Luminosidade)**: 0-100% (claridade)
  - 0% = Preto
  - 50% = Cor normal
  - 100% = Branco

**Exemplos de Cores:**
```
hsl(0, 70%, 50%)    → Vermelho
hsl(120, 70%, 50%)  → Verde
hsl(240, 70%, 50%)  → Azul
hsl(45, 90%, 55%)   → Amarelo/Dourado
hsl(280, 90%, 50%)  → Roxo/Magenta
```

**Ferramenta útil:** https://hslpicker.com/

---

## 📊 Verificando se Está Funcionando

### 1. Testar API
```bash
# Listar todas as etiquetas
curl http://localhost:5000/api/whatsapp/labels

# Ver status de um lead específico
curl http://localhost:5000/api/leads/status/TELEFONE
```

### 2. Verificar no WhatsApp Dashboard
1. Acesse `/whatsapp`
2. As etiquetas devem aparecer ao lado do nome dos contatos
3. As cores devem corresponder às configuradas

### 3. Verificar Banco de Dados
```sql
-- Ver todas as etiquetas
SELECT nome, cor, form_status, qualification_status, ordem 
FROM whatsapp_labels 
WHERE ativo = true 
ORDER BY ordem;

-- Ver leads com formulário concluído
SELECT nome, telefone_normalizado, form_status, qualification_status, pontuacao
FROM leads 
WHERE formulario_concluido = true;
```

---

## ⚙️ Arquivos Modificados/Criados

### Backend
- ✅ `shared/schema.ts` - Adicionada tabela `whatsappLabels`
- ✅ `server/routes.ts` - Adicionados 5 endpoints de API

### Frontend
- ✅ `client/src/whatsapp-platform/components/LabelManager.tsx` - **NOVO** Componente de configuração
- ✅ `client/src/whatsapp-platform/components/FormStatusBadge.tsx` - Modificado para usar etiquetas personalizadas
- ✅ `client/src/whatsapp-platform/pages/Settings.tsx` - Integrado LabelManager

### Banco de Dados
- ✅ Tabela `whatsapp_labels` criada
- ✅ 5 etiquetas padrão inseridas

---

## 🔄 Sincronização e Atualização

### Quando as Etiquetas Atualizam?
- **Imediatamente** ao criar/editar/deletar via interface
- **A cada 10 segundos** no WhatsApp Dashboard (polling automático)
- **Em tempo real** ao sincronizar novos formulários do Supabase

### Como Forçar Atualização?
1. Acesse WhatsApp Dashboard
2. Aguarde 10 segundos para o polling automático
3. Ou recarregue a página (F5)

---

## 🐛 Troubleshooting

### Problema: "Etiquetas não aparecem no WhatsApp"
**Solução:**
1. Verifique se as etiquetas existem: `GET /api/whatsapp/labels`
2. Verifique se os leads têm status correto: `GET /api/leads/status/:phone`
3. Aguarde 10 segundos para o polling atualizar
4. Recarregue a página

### Problema: "Cor não está aparecendo corretamente"
**Solução:**
1. Verifique o formato HSL: deve ser `hsl(matiz, saturação%, luminosidade%)`
2. Valores válidos: matiz 0-360, saturação 0-100%, luminosidade 0-100%
3. Exemplo correto: `hsl(142, 71%, 45%)`

### Problema: "Etiqueta não corresponde ao lead"
**Solução:**
1. Verifique o mapeamento: `formStatus` + `qualificationStatus`
2. Se `qualificationStatus` é `null` na etiqueta, ela aceita QUALQUER status
3. Verifique os dados do lead com: `GET /api/leads/status/:phone`

---

## 📈 Próximas Melhorias Possíveis

Algumas ideias para futuras expansões:

1. **Drag & Drop** para reordenar etiquetas
2. **Ícones personalizados** ao lado das etiquetas
3. **Filtros por etiqueta** na lista de conversas
4. **Estatísticas** por etiqueta (quantos leads em cada status)
5. **Bulk actions** - aplicar etiqueta em múltiplos leads
6. **Templates de etiquetas** para casos de uso específicos
7. **Exportar/Importar** configurações de etiquetas

---

## ✅ Status de Implementação

| Funcionalidade | Status |
|----------------|--------|
| Tabela no banco | ✅ Implementado |
| Endpoints CRUD | ✅ Implementado |
| Interface de configuração | ✅ Implementado |
| Exibição dinâmica | ✅ Implementado |
| Etiquetas padrão | ✅ Implementado |
| Reset para padrão | ✅ Implementado |
| Documentação | ✅ Completa |

---

**Sistema 100% funcional e pronto para uso!** 🎉

Para suporte ou dúvidas, consulte:
- `SISTEMA_ETIQUETAS_EXPLICACAO.md` - Explicação do sistema de qualificação
- Este arquivo - Guia de etiquetas personalizáveis
