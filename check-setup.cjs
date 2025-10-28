#!/usr/bin/env node

/**
 * SCRIPT DE VERIFICAÇÃO DE SETUP
 * 
 * Este script valida se o projeto está configurado corretamente após importação no Replit.
 * Execute: npm run check-setup
 */

const http = require('http');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  info: (msg) => console.log(`${COLORS.blue}ℹ${COLORS.reset} ${msg}`),
  success: (msg) => console.log(`${COLORS.green}✅${COLORS.reset} ${msg}`),
  error: (msg) => console.log(`${COLORS.red}❌${COLORS.reset} ${msg}`),
  warn: (msg) => console.log(`${COLORS.yellow}⚠️${COLORS.reset}  ${msg}`),
  section: (msg) => console.log(`\n${COLORS.cyan}${'='.repeat(60)}${COLORS.reset}\n${COLORS.cyan}${msg}${COLORS.reset}\n${COLORS.cyan}${'='.repeat(60)}${COLORS.reset}\n`),
};

async function checkEnvVariables() {
  log.section('1. VERIFICANDO VARIÁVEIS DE AMBIENTE');
  
  const checks = [
    { name: 'DATABASE_URL', required: true },
    { name: 'SUPABASE_URL', required: true },
    { name: 'SUPABASE_ANON_KEY', required: true },
    { name: 'NODE_ENV', required: false },
  ];
  
  let allPassed = true;
  
  for (const check of checks) {
    const value = process.env[check.name];
    
    if (value) {
      const masked = check.name.includes('KEY') || check.name.includes('URL') 
        ? value.substring(0, 20) + '...' 
        : value;
      log.success(`${check.name}: ${masked}`);
    } else if (check.required) {
      log.error(`${check.name}: NÃO CONFIGURADA (OBRIGATÓRIA)`);
      allPassed = false;
    } else {
      log.warn(`${check.name}: Não configurada (opcional)`);
    }
  }
  
  return allPassed;
}

async function checkDependencies() {
  log.section('2. VERIFICANDO DEPENDÊNCIAS');
  
  try {
    const { stdout } = await execPromise('npm list --depth=0 2>&1');
    
    const requiredPackages = [
      'react',
      'express',
      'drizzle-orm',
      'pg',
      '@supabase/supabase-js',
    ];
    
    let allInstalled = true;
    
    for (const pkg of requiredPackages) {
      if (stdout.includes(pkg)) {
        log.success(`${pkg}: instalado`);
      } else {
        log.error(`${pkg}: NÃO instalado`);
        allInstalled = false;
      }
    }
    
    return allInstalled;
  } catch (error) {
    log.error('Erro ao verificar dependências. Execute: npm install --legacy-peer-deps');
    return false;
  }
}

async function checkDatabaseConnection() {
  log.section('3. VERIFICANDO CONEXÃO COM BANCO DE DADOS');
  
  if (!process.env.DATABASE_URL) {
    log.error('DATABASE_URL não configurada. Configure em Tools → Database no Replit.');
    return false;
  }
  
  try {
    const { Client } = require('pg');
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    
    await client.connect();
    log.success('Conexão com PostgreSQL estabelecida');
    
    // Verificar tabelas
    const { rows } = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    const expectedTables = [
      'forms',
      'form_submissions',
      'completion_pages',
      'form_templates',
      'app_settings',
      'configurations_whatsapp',
      'leads',
    ];
    
    const existingTables = rows.map(r => r.table_name);
    
    for (const table of expectedTables) {
      if (existingTables.includes(table)) {
        log.success(`Tabela '${table}': existe`);
      } else {
        log.error(`Tabela '${table}': NÃO EXISTE. Execute: npm run db:push`);
      }
    }
    
    await client.end();
    return expectedTables.every(t => existingTables.includes(t));
  } catch (error) {
    log.error(`Erro ao conectar ao banco: ${error.message}`);
    return false;
  }
}

async function checkServerRunning() {
  log.section('4. VERIFICANDO SERVIDOR');
  
  return new Promise((resolve) => {
    const req = http.get('http://localhost:5000/api/forms', (res) => {
      if (res.statusCode === 200) {
        log.success('Servidor respondendo em http://localhost:5000');
        resolve(true);
      } else {
        log.warn(`Servidor respondeu com status ${res.statusCode}`);
        resolve(false);
      }
    });
    
    req.on('error', () => {
      log.error('Servidor NÃO está rodando. Execute: npm run dev');
      resolve(false);
    });
    
    req.setTimeout(3000, () => {
      req.destroy();
      log.error('Timeout ao conectar ao servidor');
      resolve(false);
    });
  });
}

async function checkSupabaseConfig() {
  log.section('5. VERIFICANDO CONFIGURAÇÃO DO SUPABASE');
  
  if (!process.env.DATABASE_URL) {
    log.error('DATABASE_URL não configurada. Não é possível verificar Supabase.');
    return false;
  }
  
  try {
    const { Client } = require('pg');
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    
    await client.connect();
    
    const { rows } = await client.query('SELECT * FROM app_settings LIMIT 1');
    
    if (rows.length === 0) {
      log.error('Configuração Supabase NÃO encontrada na tabela app_settings');
      log.info('Configure em /configuracoes ou execute o SQL de SETUP_INICIAL.md');
      await client.end();
      return false;
    }
    
    const settings = rows[0];
    
    if (settings.supabase_url && settings.supabase_anon_key) {
      log.success(`Supabase URL: ${settings.supabase_url.substring(0, 30)}...`);
      log.success('Supabase Anon Key: configurada');
      await client.end();
      return true;
    } else {
      log.error('Credenciais Supabase incompletas na tabela app_settings');
      await client.end();
      return false;
    }
  } catch (error) {
    log.error(`Erro ao verificar configuração Supabase: ${error.message}`);
    return false;
  }
}

async function checkSyncStatus() {
  log.section('6. VERIFICANDO SINCRONIZAÇÃO SUPABASE → POSTGRESQL');
  
  if (!process.env.DATABASE_URL) {
    log.error('DATABASE_URL não configurada.');
    return false;
  }
  
  try {
    const { Client } = require('pg');
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    
    await client.connect();
    
    const { rows } = await client.query(`
      SELECT COUNT(*) as count 
      FROM leads 
      WHERE formulario_concluido = true
    `);
    
    const syncedCount = parseInt(rows[0].count, 10);
    
    if (syncedCount > 0) {
      log.success(`${syncedCount} lead(s) sincronizado(s) do Supabase`);
      await client.end();
      return true;
    } else {
      log.warn('Nenhum lead sincronizado ainda');
      log.info('Execute: curl -X POST http://localhost:5000/api/leads/sync-from-supabase');
      await client.end();
      return false;
    }
  } catch (error) {
    log.error(`Erro ao verificar sincronização: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log(`
${COLORS.cyan}╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🔍 VERIFICADOR DE SETUP - FORMULÁRIOS + WHATSAPP       ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝${COLORS.reset}
`);

  const results = {
    env: await checkEnvVariables(),
    deps: await checkDependencies(),
    db: await checkDatabaseConnection(),
    server: await checkServerRunning(),
    supabase: await checkSupabaseConfig(),
    sync: await checkSyncStatus(),
  };
  
  log.section('RESUMO FINAL');
  
  const checks = [
    { name: 'Variáveis de Ambiente', passed: results.env },
    { name: 'Dependências', passed: results.deps },
    { name: 'Banco de Dados', passed: results.db },
    { name: 'Servidor', passed: results.server },
    { name: 'Configuração Supabase', passed: results.supabase },
    { name: 'Sincronização Leads', passed: results.sync },
  ];
  
  for (const check of checks) {
    if (check.passed) {
      log.success(check.name);
    } else {
      log.error(check.name);
    }
  }
  
  const allPassed = Object.values(results).every(r => r === true);
  
  console.log('\n');
  
  if (allPassed) {
    log.success('✅ TUDO CONFIGURADO CORRETAMENTE!');
    console.log(`
${COLORS.green}┌─────────────────────────────────────────────────────────┐
│                                                         │
│  🎉 Sistema pronto para uso!                           │
│                                                         │
│  Acesse:                                                │
│  - Formulários: http://localhost:5000/                 │
│  - WhatsApp: http://localhost:5000/whatsapp            │
│                                                         │
└─────────────────────────────────────────────────────────┘${COLORS.reset}
    `);
  } else {
    log.error('❌ ALGUNS PROBLEMAS FORAM ENCONTRADOS');
    console.log(`
${COLORS.yellow}┌─────────────────────────────────────────────────────────┐
│                                                         │
│  ⚠️  Corrija os problemas acima antes de continuar     │
│                                                         │
│  📚 Consulte: SETUP_INICIAL.md                         │
│                                                         │
└─────────────────────────────────────────────────────────┘${COLORS.reset}
    `);
    process.exit(1);
  }
}

main().catch(error => {
  log.error(`Erro fatal: ${error.message}`);
  process.exit(1);
});
