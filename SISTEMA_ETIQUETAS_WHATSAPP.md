# 🏷️ Sistema de Etiquetas Personalizáveis - WhatsApp Dashboard

## 📋 Visão Geral

Sistema de etiquetas com **textos fixos** mas **cores 100% personalizáveis** para organizar visualmente o status dos leads no WhatsApp Dashboard. Similar ao sistema de personalização de cores da plataforma de formulários.

## 🎯 Conceito

- **Textos Fixos**: Os nomes das etiquetas são pré-definidos e descritivos
- **Cores Personalizáveis**: As cores podem ser alteradas usando um Color Picker visual (formato HSL)
- **Mapeamento Inteligente**: Cada etiqueta é automaticamente aplicada baseada no status do formulário

## 📊 Etiquetas Padrão

### 1. Formulário não enviado
- **Cor padrão**: `hsl(210, 40%, 50%)` (azul)
- **Quando aparece**: Lead sem formulário enviado ainda
- **Mapeamento**: `formStatus = 'not_sent'`

### 2. Formulário incompleto
- **Cor padrão**: `hsl(39, 100%, 50%)` (laranja)
- **Quando aparece**: Lead iniciou o formulário mas não completou
- **Mapeamento**: `formStatus = 'incomplete'`

### 3. Formulário aprovado
- **Cor padrão**: `hsl(142, 71%, 45%)` (verde)
- **Quando aparece**: Lead completou o formulário E foi qualificado (pontuação suficiente)
- **Mapeamento**: `formStatus = 'completed' AND qualificationStatus = 'approved'`

### 4. Formulário reprovado
- **Cor padrão**: `hsl(0, 84%, 60%)` (vermelho)
- **Quando aparece**: Lead completou o formulário mas NÃO foi qualificado (pontuação insuficiente)
- **Mapeamento**: `formStatus = 'completed' AND qualificationStatus = 'rejected'`

## 🎨 Como Personalizar as Cores

### Interface de Configuração

1. **Acessar configurações**:
   - Vá para `/whatsapp/settings`
   - Ou clique no botão "⚙️ Configurar API" no WhatsApp Dashboard

2. **Localizar seção**:
   - Role a página até encontrar "**Etiquetas Personalizadas**"

3. **Editar cor de uma etiqueta**:
   - Clique no ícone de **lápis** ao lado da etiqueta
   - Uma janela modal será aberta
   - Use o **Color Picker** para escolher a nova cor
   - A cor é salva no formato HSL (ex: `hsl(210, 40%, 50%)`)
   - Clique em **Salvar**

4. **Criar nova etiqueta customizada**:
   - Clique em "**➕ Adicionar Nova Etiqueta**"
   - Preencha:
     - Nome da etiqueta
     - Cor (usando Color Picker)
     - Status do Formulário
     - Status de Qualificação
   - Clique em **Criar**

5. **Deletar etiqueta**:
   - Clique no ícone de **lixeira** ao lado da etiqueta
   - Confirme a exclusão

6. **Resetar para padrão**:
   - Clique em "**🔄 Resetar**"
   - Confirme a ação
   - Todas as etiquetas personalizadas serão removidas
   - As 4 etiquetas padrão serão recriadas com cores originais

## 🔧 Tecnologia

### Banco de Dados

Tabela: `whatsapp_labels`

```sql
CREATE TABLE whatsapp_labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,                    -- Nome da etiqueta
  cor TEXT NOT NULL,                     -- Cor no formato HSL
  form_status TEXT NOT NULL,             -- Status do formulário
  qualification_status TEXT,             -- Status de qualificação (pode ser null)
  ordem INTEGER NOT NULL DEFAULT 0,      -- Ordem de exibição
  ativo BOOLEAN DEFAULT true,            -- Se está ativa
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### APIs RESTful

#### `GET /api/whatsapp/labels`
Lista todas as etiquetas ativas ordenadas por `ordem`.

**Resposta:**
```json
[
  {
    "id": "uuid",
    "nome": "Formulário não enviado",
    "cor": "hsl(210, 40%, 50%)",
    "formStatus": "not_sent",
    "qualificationStatus": null,
    "ordem": 1,
    "ativo": true
  }
]
```

#### `POST /api/whatsapp/labels`
Cria uma nova etiqueta personalizada.

**Body:**
```json
{
  "nome": "VIP Aprovado",
  "cor": "hsl(280, 70%, 50%)",
  "formStatus": "completed",
  "qualificationStatus": "approved",
  "ordem": 10
}
```

#### `PUT /api/whatsapp/labels/:id`
Atualiza uma etiqueta existente (principalmente para mudar a cor).

**Body:**
```json
{
  "cor": "hsl(340, 80%, 60%)"
}
```

#### `DELETE /api/whatsapp/labels/:id`
Remove uma etiqueta (soft delete, marca como `ativo = false`).

#### `POST /api/whatsapp/labels/reset`
Desativa todas as etiquetas atuais e recria as 4 etiquetas padrão com cores originais.

### Frontend

#### Componente: `FormStatusBadge`
Localização: `client/src/whatsapp-platform/components/FormStatusBadge.tsx`

**Funcionalidades:**
- Carrega etiquetas da API ao montar
- Faz polling a cada 10 segundos para atualizar status
- Aplica cor personalizada automaticamente
- Exibe pontuação quando disponível

**Exemplo de uso:**
```tsx
<FormStatusBadge telefone="5531999999999" />
```

#### Componente: `LabelManager`
Localização: `client/src/whatsapp-platform/components/LabelManager.tsx`

**Funcionalidades:**
- Interface visual de gerenciamento
- Color Picker integrado (componente `ColorPicker`)
- CRUD completo de etiquetas
- Validação de campos obrigatórios

#### Componente: `ColorPicker`
Localização: `client/src/components/design/ColorPicker.tsx`

Reutilizado da plataforma de formulários, permite escolher cores no formato HSL com interface visual.

## 📝 Fluxo Completo

### 1. Submissão do Formulário
```
Usuário → Formulário Público → Supabase (form_submissions)
```

### 2. Sincronização
```
Supabase → API Sync (/api/leads/sync-from-supabase) → PostgreSQL (leads table)
```

**Comando manual:**
```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

### 3. Exibição no WhatsApp
```
WhatsApp Dashboard → Polling (10s) → GET /api/leads/whatsapp-status
                   → FormStatusBadge → GET /api/whatsapp/labels
                   → Aplica cor personalizada
```

### 4. Personalização
```
Usuário → /whatsapp/settings → LabelManager → PUT /api/whatsapp/labels/:id
                             → Nova cor salva → Atualiza em tempo real
```

## 🎯 Benefícios

✅ **Visual Intuitivo**: Cores facilitam identificação rápida do status  
✅ **Personalizável**: Adapte as cores à identidade visual da sua empresa  
✅ **Automático**: Etiquetas aplicadas automaticamente baseadas no status  
✅ **Em Tempo Real**: Atualização a cada 10 segundos via polling  
✅ **Escalável**: Adicione novas etiquetas customizadas conforme necessário  
✅ **Resetável**: Volte para o padrão com 1 clique  

## 🐛 Troubleshooting

### Etiquetas não aparecem no WhatsApp

**Causa:** Leads não sincronizados do Supabase para PostgreSQL

**Solução:**
```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

### Cor não atualiza

**Causa:** Cache do navegador ou polling não executou ainda

**Solução:**
1. Aguarde até 10 segundos (próximo polling)
2. Se não atualizar, recarregue a página (F5)

### Erro ao salvar etiqueta

**Causa:** Nome vazio ou dados inválidos

**Solução:**
- Verifique se o nome da etiqueta está preenchido
- Verifique se selecionou um status válido
- Veja o console do navegador para detalhes do erro

## 📚 Arquivos Relacionados

### Schema
- `shared/schema.ts` - Definição da tabela `whatsappLabels`

### Backend
- `server/routes.ts` - Rotas da API de etiquetas (linhas ~1906-2040)
- `server/db.ts` - Conexão PostgreSQL

### Frontend
- `client/src/whatsapp-platform/components/FormStatusBadge.tsx` - Badge que exibe a etiqueta
- `client/src/whatsapp-platform/components/LabelManager.tsx` - Interface de gerenciamento
- `client/src/whatsapp-platform/pages/Settings.tsx` - Página de configurações
- `client/src/components/design/ColorPicker.tsx` - Color picker HSL

### Documentação
- `replit.md` - Documentação principal do projeto
- `SISTEMA_ETIQUETAS_WHATSAPP.md` - Este arquivo

## 🔒 Segurança

- ✅ Validação de campos obrigatórios no frontend e backend
- ✅ Soft delete (marca como inativo ao invés de deletar permanentemente)
- ✅ Formato HSL validado
- ✅ IDs UUID gerados automaticamente

## 🚀 Exemplo de Uso Avançado

### Criar etiqueta VIP customizada

```bash
curl -X POST http://localhost:5000/api/whatsapp/labels \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "VIP - Aprovado",
    "cor": "hsl(280, 80%, 50%)",
    "formStatus": "completed",
    "qualificationStatus": "approved",
    "ordem": 5
  }'
```

### Alterar apenas a cor de uma etiqueta

```bash
curl -X PUT http://localhost:5000/api/whatsapp/labels/UUID-AQUI \
  -H "Content-Type: application/json" \
  -d '{
    "cor": "hsl(340, 90%, 60%)"
  }'
```

---

**Última atualização:** 27 de outubro de 2025  
**Versão:** 1.0  
**Status:** ✅ Totalmente implementado e funcional
