# 🚀 LEIA ISSO PRIMEIRO - SETUP PÓS-IMPORTAÇÃO

## ⚡ INÍCIO RÁPIDO (1 comando)

```bash
./setup-post-import.sh
```

**Este script vai:**
- ✅ Verificar e corrigir `vite.config.ts` e `drizzle.config.ts`
- ✅ Instalar dependências (557 packages)
- ✅ Sincronizar database schema
- ✅ Inicializar etiquetas WhatsApp automaticamente
- ✅ Validar que tudo está funcionando

---

## ❓ Por Que Preciso Fazer Isso?

O projeto tem **duas estruturas de pastas**:

| Pasta | O Que Contém |
|-------|--------------|
| `client/` + `shared/` | ✅ **Plataforma COMPLETA** (Formulários + WhatsApp) |
| `client_whatsapp/` + `shared_whatsapp/` | ❌ Apenas WhatsApp (legacy) |

**Se os configs apontarem para a pasta errada, você só verá o WhatsApp!**

---

## 🐛 Problema? Plataforma Mostra Só WhatsApp?

**Causa**: `vite.config.ts` está apontando para `client_whatsapp/` ao invés de `client/`

**Solução**: Execute o script:
```bash
./setup-post-import.sh
```

---

## 📖 Documentação Completa

- **[SETUP_POS_IMPORTACAO.md](./SETUP_POS_IMPORTACAO.md)** - Guia completo com troubleshooting
- **[README.md](./README.md)** - Documentação geral do sistema
- **[replit.md](./replit.md)** - Configurações do Replit

---

## ✅ Como Saber se Funcionou?

Acesse estas URLs e veja se todas retornam HTTP 200:

| URL | O Que Deve Aparecer |
|-----|---------------------|
| `/` | "Sistema de Qualificação de Leads" |
| `/admin` | Página de criar formulário |
| `/whatsapp` | Dashboard WhatsApp |
| `/whatsapp/settings` | Configurações + **Etiquetas Personalizadas** |

**Se todas funcionarem, está PERFEITO! 🎉**

---

**Última atualização**: 27 de outubro de 2025
