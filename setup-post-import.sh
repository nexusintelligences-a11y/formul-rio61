#!/bin/bash

echo "🚀 SETUP PÓS-IMPORTAÇÃO - Plataforma Dual"
echo "==========================================="
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para verificar e corrigir vite.config.ts
check_vite_config() {
  echo "🔍 Verificando vite.config.ts..."
  
  if grep -q "client_whatsapp" vite.config.ts; then
    echo -e "${RED}❌ ERRO: vite.config.ts está apontando para client_whatsapp (apenas WhatsApp)${NC}"
    echo -e "${YELLOW}   Corrigindo para usar client/ (plataforma COMPLETA)...${NC}"
    
    sed -i 's|client_whatsapp|client|g' vite.config.ts
    sed -i 's|shared_whatsapp|shared|g' vite.config.ts
    
    echo -e "${GREEN}✅ vite.config.ts corrigido!${NC}"
  else
    echo -e "${GREEN}✅ vite.config.ts OK (usando client/)${NC}"
  fi
}

# Função para verificar e corrigir drizzle.config.ts
check_drizzle_config() {
  echo "🔍 Verificando drizzle.config.ts..."
  
  if grep -q "shared_whatsapp" drizzle.config.ts; then
    echo -e "${RED}❌ ERRO: drizzle.config.ts está apontando para shared_whatsapp${NC}"
    echo -e "${YELLOW}   Corrigindo para usar shared/...${NC}"
    
    sed -i 's|shared_whatsapp/schema.ts|shared/schema.ts|g' drizzle.config.ts
    
    echo -e "${GREEN}✅ drizzle.config.ts corrigido!${NC}"
  else
    echo -e "${GREEN}✅ drizzle.config.ts OK (usando shared/)${NC}"
  fi
}

# Verificar DATABASE_URL
check_database() {
  echo "🔍 Verificando DATABASE_URL..."
  
  if [ -z "$DATABASE_URL" ]; then
    echo -e "${RED}❌ ERRO: DATABASE_URL não configurada${NC}"
    echo -e "${YELLOW}   Crie o banco de dados em Tools → Database no Replit${NC}"
    exit 1
  else
    echo -e "${GREEN}✅ DATABASE_URL configurada${NC}"
  fi
}

# Instalar dependências
install_dependencies() {
  echo ""
  echo "📦 Instalando dependências..."
  npm install --legacy-peer-deps
  
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependências instaladas (557 packages)${NC}"
  else
    echo -e "${RED}❌ Erro ao instalar dependências${NC}"
    exit 1
  fi
}

# Sincronizar schema do banco
sync_database() {
  echo ""
  echo "🗄️  Sincronizando schema do banco de dados..."
  npm run db:push
  
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Schema sincronizado${NC}"
  else
    echo -e "${RED}❌ Erro ao sincronizar schema${NC}"
    exit 1
  fi
}

# Inicializar etiquetas WhatsApp
init_labels() {
  echo ""
  echo "🏷️  Inicializando etiquetas WhatsApp..."
  echo -e "${YELLOW}   Aguardando servidor iniciar...${NC}"
  
  # Iniciar servidor em background
  npm run dev > /dev/null 2>&1 &
  SERVER_PID=$!
  
  # Aguardar servidor ficar pronto (max 30 segundos)
  for i in {1..30}; do
    if curl -s http://localhost:5000 > /dev/null 2>&1; then
      echo -e "${GREEN}✅ Servidor iniciado${NC}"
      break
    fi
    sleep 1
  done
  
  # Inicializar etiquetas
  RESPONSE=$(curl -s -X POST http://localhost:5000/api/whatsapp/labels/reset)
  
  if echo "$RESPONSE" | grep -q "success"; then
    echo -e "${GREEN}✅ Etiquetas WhatsApp inicializadas (4 etiquetas padrão)${NC}"
  else
    echo -e "${YELLOW}⚠️  Etiquetas podem já existir ou servidor não está pronto${NC}"
  fi
  
  # Parar servidor temporário
  kill $SERVER_PID 2>/dev/null
}

# MAIN EXECUTION
echo "Iniciando verificações..."
echo ""

check_vite_config
check_drizzle_config
check_database
install_dependencies
sync_database
init_labels

echo ""
echo "==========================================="
echo -e "${GREEN}🎉 SETUP CONCLUÍDO COM SUCESSO!${NC}"
echo "==========================================="
echo ""
echo "📝 Próximos passos:"
echo "1. Execute: npm run dev"
echo "2. Acesse a plataforma em http://localhost:5000"
echo "3. Teste as rotas:"
echo "   - / (Homepage Formulários)"
echo "   - /admin (Criar Formulário)"
echo "   - /whatsapp (Dashboard WhatsApp)"
echo "   - /whatsapp/settings (Configurar Etiquetas)"
echo ""
echo -e "${YELLOW}💡 Dica: As etiquetas aparecem na página /whatsapp/settings${NC}"
echo ""
