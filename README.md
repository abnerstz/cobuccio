# 💰 Carteira Digital - Sistema Full Stack

Sistema completo de carteira digital desenvolvido com arquitetura moderna, permitindo operações financeiras seguras de depósito, transferência e reversão de transações.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Configuração](#instalação-e-configuração)
- [Executando a Aplicação](#executando-a-aplicação)
- [Testes](#testes)
- [Documentação da API](#documentação-da-api)
- [Modelagem de Dados](#modelagem-de-dados)
- [Regras de Negócio](#regras-de-negócio)
- [Segurança](#segurança)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Comandos Úteis](#comandos-úteis)
- [Troubleshooting](#troubleshooting)

## 🎯 Visão Geral

A Carteira Digital é uma aplicação full stack que permite aos usuários:

- **Autenticação completa**: Cadastro, login, renovação de tokens e logout
- **Operações financeiras**: Depósito, transferência entre usuários e reversão de transações
- **Gestão de saldo**: Consulta de saldo em tempo real
- **Histórico de transações**: Visualização paginada de todas as operações realizadas

A aplicação foi desenvolvida seguindo princípios de Clean Architecture, SOLID e boas práticas de desenvolvimento, garantindo código escalável, testável e de fácil manutenção.

## 🚀 Tecnologias

### Backend

- **NestJS 10.3.0**: Framework Node.js progressivo para construção de aplicações server-side eficientes e escaláveis
- **TypeScript 5.3.3**: Superset do JavaScript com tipagem estática
- **Prisma 5.7.1**: ORM moderno com type-safety e migrations automáticas
- **PostgreSQL 15**: Banco de dados relacional robusto e confiável
- **JWT**: Autenticação baseada em tokens com refresh tokens
- **Passport**: Middleware de autenticação flexível
- **bcrypt**: Hash seguro de senhas
- **class-validator**: Validação de DTOs
- **Swagger**: Documentação interativa da API
- **Jest**: Framework de testes unitários

### Frontend

- **Next.js 14.0.4**: Framework React com SSR, SSG e App Router
- **React 18.2.0**: Biblioteca para construção de interfaces de usuário
- **TypeScript 5.3.3**: Tipagem estática para maior segurança
- **Tailwind CSS 3.4.0**: Framework CSS utility-first
- **Zustand 4.4.7**: Gerenciamento de estado leve e simples
- **TanStack Query 5.14.2**: Gerenciamento de estado do servidor e cache
- **React Hook Form 7.49.2**: Formulários performáticos com validação
- **Zod 3.22.4**: Validação de schemas TypeScript-first
- **Axios 1.6.2**: Cliente HTTP para requisições à API
- **Vitest 1.1.0**: Framework de testes rápido e moderno
- **React Testing Library**: Testes de componentes focados em comportamento do usuário

### DevOps

- **Docker**: Containerização da aplicação
- **Docker Compose**: Orquestração de containers

## 🏗️ Arquitetura

### Backend - Clean Architecture

A aplicação backend segue os princípios de Clean Architecture, organizando o código em camadas bem definidas:

```
backend/src/
├── auth/              # Módulo de autenticação
│   ├── guards/        # Guards de autenticação (JWT, Refresh)
│   ├── strategies/    # Estratégias Passport (JWT, Refresh)
│   ├── dto/           # Data Transfer Objects
│   └── *.service.ts   # Lógica de negócio
├── users/             # Módulo de usuários
│   ├── entities/      # Entidades do domínio
│   ├── *.repository.ts # Camada de acesso a dados
│   └── *.service.ts    # Lógica de negócio
├── transactions/      # Módulo de transações
│   ├── dto/           # Data Transfer Objects
│   ├── entities/      # Entidades do domínio
│   ├── *.repository.ts # Camada de acesso a dados
│   └── *.service.ts   # Lógica de negócio
├── common/            # Código compartilhado
│   ├── decorators/    # Decorators customizados
│   ├── dto/           # DTOs compartilhados
│   ├── filters/       # Exception filters
│   ├── interceptors/  # Interceptors (logging, transformação)
│   └── utils/         # Utilitários
├── prisma/            # Configuração do Prisma
└── config/            # Configurações da aplicação
```

#### Padrões e Princípios

- **Repository Pattern**: Abstração da camada de acesso a dados
- **Dependency Injection**: Inversão de controle para desacoplamento
- **DTO Pattern**: Transferência de dados tipada e validada
- **Guard Pattern**: Proteção de rotas e autenticação
- **SOLID Principles**: Código modular e extensível
- **Transaction Management**: Operações financeiras atômicas usando transações do banco

### Frontend - Arquitetura Modular

O frontend utiliza uma arquitetura modular baseada em features e responsabilidades:

```
frontend/
├── app/                    # App Router do Next.js
│   ├── (auth)/             # Rotas de autenticação
│   ├── (dashboard)/        # Rotas do dashboard (protegidas)
│   └── providers.tsx       # Providers globais (Query, etc)
├── components/             # Componentes React
│   ├── ui/                 # Componentes de UI reutilizáveis
│   ├── layout/             # Componentes de layout
│   └── dashboard/          # Componentes específicos do dashboard
├── hooks/                  # Custom hooks
├── services/               # Serviços de API
├── store/                  # Gerenciamento de estado (Zustand)
├── lib/                    # Utilitários e configurações
│   ├── api.ts              # Configuração do Axios
│   ├── auth.ts             # Utilitários de autenticação
│   └── validations.ts      # Schemas de validação (Zod)
└── types/                  # Definições de tipos TypeScript
```

#### Padrões Utilizados

- **Custom Hooks**: Lógica reutilizável encapsulada em hooks
- **Service Layer**: Abstração das chamadas à API
- **State Management**: Zustand para estado global, React Query para estado do servidor
- **Component Composition**: Componentes pequenos e focados
- **Type Safety**: TypeScript em toda a aplicação

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js 20+** ([Download](https://nodejs.org/))
- **npm** ou **yarn** (gerenciador de pacotes)
- **Docker** e **Docker Compose** ([Download](https://www.docker.com/get-started))
- **Git** ([Download](https://git-scm.com/))

## 🔧 Instalação e Configuração

### 1. Clone o Repositório

```bash
git clone <repository-url>
cd cobuccio
```

### 2. Configure as Variáveis de Ambiente

#### Backend

```bash
cd backend
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/wallet?schema=public
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=wallet

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRATION=1h
JWT_REFRESH_EXPIRATION=7d

# Application
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=10

# Logging
LOG_LEVEL=debug
```

#### Frontend

```bash
cd ../frontend
cp .env.local.example .env.local
```

Edite o arquivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=Carteira Digital
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### 3. Inicie o Banco de Dados

```bash
# Na raiz do projeto
docker-compose up -d
```

Isso iniciará o PostgreSQL em `localhost:5432`.

### 4. Configure o Backend

```bash
cd backend

# Instale as dependências
npm install

# Gere o Prisma Client
npm run prisma:generate

# Execute as migrations
npm run prisma:migrate

# (Opcional) Popule o banco com dados de exemplo
npm run prisma:seed
```

### 5. Configure o Frontend

```bash
cd ../frontend

# Instale as dependências
npm install
```

## 🚀 Executando a Aplicação

### Desenvolvimento

#### Backend

```bash
cd backend
npm run start:dev
```

O servidor estará disponível em `http://localhost:3001`

#### Frontend

```bash
cd frontend
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`

### Produção

#### Backend

```bash
cd backend
npm run build
npm run start:prod
```

#### Frontend

```bash
cd frontend
npm run build
npm run start
```

## 🧪 Testes

### Backend

```bash
cd backend

# Executar todos os testes unitários
npm run test

# Executar testes em modo watch
npm run test:watch

# Executar testes com cobertura
npm run test:cov

# Executar testes em modo debug
npm run test:debug
```

Os testes unitários cobrem:
- **AuthService**: Validação de senhas, registro, login, refresh tokens
- **UsersService**: Busca de usuários, consulta de saldo
- **TransactionsService**: Depósito, transferência, reversão (incluindo casos de erro)

### Frontend

```bash
cd frontend

# Executar todos os testes
npm run test

# Executar testes em modo watch
npm run test:watch

# Executar testes com cobertura
npm run test:cov
```

Os testes do frontend cobrem:
- **Hooks**: `useAuth`, `useTransactions`
- **Store**: `auth-store` (Zustand)
- **Componentes**: `BalanceCard` (integração)

## 📖 Documentação da API

A documentação interativa da API está disponível via Swagger:

**URL**: `http://localhost:3001/api/docs`

### Endpoints Principais

#### Autenticação (`/auth`)

- **POST `/auth/register`**: Cadastro de novo usuário
  - Body: `{ email, name, cpf, password }`
  - Retorna: Usuário criado e tokens de autenticação (em cookies)

- **POST `/auth/login`**: Login de usuário existente
  - Body: `{ email, password }`
  - Retorna: Dados do usuário e tokens de autenticação (em cookies)

- **POST `/auth/refresh`**: Renovação de tokens
  - Requer: Cookie `refresh_token`
  - Retorna: Novos tokens (em cookies)

- **POST `/auth/logout`**: Logout do usuário
  - Requer: Autenticação JWT
  - Limpa: Cookies de autenticação

#### Transações (`/transactions`)

- **POST `/transactions/deposit`**: Realizar depósito
  - Requer: Autenticação JWT
  - Body: `{ amount, description? }`
  - Retorna: Transação criada e novo saldo

- **POST `/transactions/transfer`**: Realizar transferência
  - Requer: Autenticação JWT
  - Body: `{ toUserId, amount, description? }`
  - Retorna: Transações de saída e entrada criadas

- **POST `/transactions/:id/reverse`**: Reverter transação
  - Requer: Autenticação JWT
  - Body: `{ reason }`
  - Retorna: Confirmação de reversão

- **GET `/transactions`**: Histórico de transações (paginado)
  - Requer: Autenticação JWT
  - Query: `?page=1&limit=10`
  - Retorna: Lista paginada de transações

- **GET `/transactions/:id`**: Detalhes de uma transação
  - Requer: Autenticação JWT
  - Retorna: Detalhes da transação

#### Usuários (`/users`)

- **GET `/users/balance`**: Consultar saldo
  - Requer: Autenticação JWT
  - Retorna: Saldo atual do usuário

## 📊 Modelagem de Dados

### Schema do Banco de Dados (Prisma)

#### User (Usuário)

```prisma
model User {
  id                   String        @id @default(uuid())
  email                String        @unique
  name                 String
  password             String        // Hash bcrypt
  cpf                  String        @unique
  balance              Decimal       @default(0) @db.Decimal(10, 2)
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt
  sentTransactions     Transaction[] @relation("SentTransactions")
  receivedTransactions Transaction[] @relation("ReceivedTransactions")
}
```

**Campos**:
- `id`: UUID único do usuário
- `email`: Email único do usuário
- `name`: Nome completo
- `password`: Hash da senha (bcrypt, salt rounds: 10)
- `cpf`: CPF único do usuário
- `balance`: Saldo atual (Decimal com 2 casas decimais)
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

#### Transaction (Transação)

```prisma
model Transaction {
  id          String               @id @default(uuid())
  type        TransactionType      // DEPOSIT, TRANSFER_IN, TRANSFER_OUT
  amount      Decimal              @db.Decimal(10, 2)
  fromUserId  String?
  toUserId    String?
  status      TransactionStatus    @default(COMPLETED) // COMPLETED, REVERSED
  description String?
  createdAt   DateTime             @default(now())
  fromUser    User?                @relation("SentTransactions", fields: [fromUserId], references: [id])
  toUser      User?                @relation("ReceivedTransactions", fields: [toUserId], references: [id])
  reversal    TransactionReversal?
}
```

**Tipos de Transação**:
- `DEPOSIT`: Depósito realizado pelo usuário
- `TRANSFER_OUT`: Transferência enviada
- `TRANSFER_IN`: Transferência recebida

**Status**:
- `COMPLETED`: Transação concluída
- `REVERSED`: Transação estornada

#### TransactionReversal (Reversão)

```prisma
model TransactionReversal {
  id            String      @id @default(uuid())
  transactionId String      @unique
  reason        String
  createdAt     DateTime    @default(now())
  transaction   Transaction @relation(fields: [transactionId], references: [id], onDelete: Cascade)
}
```

## 🎯 Regras de Negócio

### 1. Depósito

- Permite adicionar valor ao saldo do usuário
- **Normalização de saldo negativo**: Se o usuário tiver saldo negativo (ex: -50) e depositar 100, o saldo resultante será 50 (não 50)
- Cria uma transação do tipo `DEPOSIT` com status `COMPLETED`
- Operação atômica: saldo e transação são atualizados em uma única transação do banco

### 2. Transferência

- Permite transferir valor entre usuários
- **Validações**:
  - Usuário não pode transferir para si mesmo
  - Saldo deve ser suficiente (saldo atual >= valor da transferência)
  - Ambos os usuários (remetente e destinatário) devem existir
- Cria duas transações:
  - `TRANSFER_OUT` para o remetente
  - `TRANSFER_IN` para o destinatário
- Operação atômica: saldos de ambos os usuários e ambas as transações são atualizados em uma única transação do banco

### 3. Reversão

- Permite estornar transações já realizadas
- **Regras de autorização**:
  - Depósitos: Apenas o usuário que recebeu o depósito pode estorná-lo
  - Transferências enviadas: Apenas o remetente pode estornar
  - Transferências recebidas: Não podem ser estornadas diretamente (o remetente deve solicitar)
- **Validações**:
  - Transação não pode já ter sido estornada
  - Para depósitos: Saldo resultante não pode ficar negativo
  - Para transferências: Destinatário deve ter saldo suficiente para devolver o valor
- Atualiza o status da transação para `REVERSED`
- Cria um registro de `TransactionReversal` com o motivo
- Operação atômica: todos os saldos e status são atualizados em uma única transação do banco

### 4. Consulta de Saldo

- Retorna o saldo atual do usuário autenticado
- Saldo é sempre retornado como número decimal com 2 casas decimais

### 5. Histórico de Transações

- Retorna apenas transações do usuário autenticado (enviadas ou recebidas)
- Suporta paginação com `page` e `limit`
- Ordenação padrão: mais recentes primeiro

## 🔒 Segurança

### Autenticação e Autorização

- **JWT Tokens**: Autenticação baseada em tokens JWT
  - Access Token: Expira em 1 hora (configurável)
  - Refresh Token: Expira em 7 dias (configurável)
  - Tokens armazenados em cookies HTTP-only para proteção contra XSS

- **Passport Strategies**:
  - `JwtStrategy`: Validação de access tokens
  - `JwtRefreshStrategy`: Validação de refresh tokens

- **Guards**:
  - `JwtAuthGuard`: Proteção de rotas que requerem autenticação
  - `JwtRefreshGuard`: Proteção da rota de refresh token

### Proteção de Dados

- **Hash de Senhas**: bcrypt com 10 salt rounds
- **Validação de Inputs**: class-validator para validação de DTOs
- **SQL Injection Protection**: Prisma ORM com queries parametrizadas
- **CORS**: Configurado para aceitar apenas requisições do frontend autorizado
- **Helmet**: Headers de segurança HTTP
- **Rate Limiting**: Throttler configurado com múltiplos limites:
  - Curto prazo: 20 requisições/minuto
  - Médio prazo: 100 requisições/10 minutos
  - Longo prazo: 1000 requisições/hora

### Boas Práticas

- **Cookies HTTP-only**: Tokens não acessíveis via JavaScript
- **Validação de DTOs**: Todos os inputs são validados antes do processamento
- **Transações Atômicas**: Operações financeiras usam transações do banco para garantir consistência
- **Error Handling**: Tratamento centralizado de exceções com mensagens apropriadas
- **Logging**: Interceptor de logging para rastreamento de requisições

## 📁 Estrutura do Projeto

```
cobuccio/
├── backend/
│   ├── src/
│   │   ├── auth/              # Módulo de autenticação
│   │   ├── users/              # Módulo de usuários
│   │   ├── transactions/       # Módulo de transações
│   │   ├── common/             # Código compartilhado
│   │   ├── prisma/             # Serviço Prisma
│   │   ├── config/             # Configurações
│   │   ├── health/             # Health check
│   │   ├── app.module.ts       # Módulo raiz
│   │   └── main.ts             # Entry point
│   ├── prisma/
│   │   ├── schema.prisma       # Schema do banco
│   │   ├── migrations/         # Migrations
│   │   └── seed.ts             # Seed do banco
│   ├── test/                   # Testes unitários
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/                    # App Router (Next.js)
│   ├── components/             # Componentes React
│   ├── hooks/                  # Custom hooks
│   ├── services/               # Serviços de API
│   ├── store/                  # Estado global (Zustand)
│   ├── lib/                    # Utilitários
│   ├── types/                  # Tipos TypeScript
│   ├── test/                   # Testes
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml          # Configuração Docker
└── README.md                   # Este arquivo
```

## 📝 Variáveis de Ambiente

### Backend (.env)

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `DATABASE_URL` | URL de conexão do PostgreSQL | - |
| `DATABASE_HOST` | Host do banco de dados | `localhost` |
| `DATABASE_PORT` | Porta do banco de dados | `5432` |
| `DATABASE_USER` | Usuário do banco | `postgres` |
| `DATABASE_PASSWORD` | Senha do banco | `postgres` |
| `DATABASE_NAME` | Nome do banco | `wallet` |
| `JWT_SECRET` | Chave secreta para access tokens | - |
| `JWT_REFRESH_SECRET` | Chave secreta para refresh tokens | - |
| `JWT_EXPIRATION` | Tempo de expiração do access token | `1h` |
| `JWT_REFRESH_EXPIRATION` | Tempo de expiração do refresh token | `7d` |
| `NODE_ENV` | Ambiente de execução | `development` |
| `PORT` | Porta do servidor | `3001` |
| `FRONTEND_URL` | URL do frontend (para CORS) | `http://localhost:3000` |
| `THROTTLE_TTL` | Janela de tempo para rate limiting (ms) | `60000` |
| `THROTTLE_LIMIT` | Limite de requisições por janela | `10` |
| `LOG_LEVEL` | Nível de log | `debug` |

### Frontend (.env.local)

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `NEXT_PUBLIC_API_URL` | URL da API backend | `http://localhost:3001` |
| `NEXT_PUBLIC_APP_NAME` | Nome da aplicação | `Carteira Digital` |
| `NEXT_PUBLIC_APP_VERSION` | Versão da aplicação | `1.0.0` |

## 🛠️ Comandos Úteis

### Backend

```bash
# Desenvolvimento
npm run start:dev          # Inicia em modo desenvolvimento (watch)
npm run start:debug        # Inicia em modo debug

# Produção
npm run build              # Compila o projeto
npm run start:prod         # Inicia em modo produção

# Prisma
npm run prisma:generate    # Gera o Prisma Client
npm run prisma:migrate     # Executa migrations
npm run prisma:studio      # Abre o Prisma Studio (GUI)
npm run prisma:seed        # Popula o banco com dados de exemplo

# Qualidade de Código
npm run lint               # Executa o ESLint
npm run format             # Formata o código com Prettier

# Testes
npm run test               # Executa testes unitários
npm run test:watch         # Executa testes em modo watch
npm run test:cov           # Executa testes com cobertura
npm run test:debug         # Executa testes em modo debug
```

### Frontend

```bash
# Desenvolvimento
npm run dev                # Inicia em modo desenvolvimento

# Produção
npm run build              # Compila o projeto
npm run start              # Inicia em modo produção

# Qualidade de Código
npm run lint               # Executa o ESLint

# Testes
npm run test               # Executa testes
npm run test:watch         # Executa testes em modo watch
npm run test:cov           # Executa testes com cobertura
```

### Docker

```bash
# Iniciar PostgreSQL
docker-compose up -d

# Ver logs do PostgreSQL
docker-compose logs -f postgres

# Parar PostgreSQL
docker-compose down

# Parar e remover volumes (cuidado: apaga dados!)
docker-compose down -v

# Verificar se está rodando
docker ps | grep wallet-db
```

## 🐛 Troubleshooting

### Erro de Conexão com Banco de Dados

**Problema**: `Can't reach database server` ou `Connection refused`

**Soluções**:
1. Verifique se o PostgreSQL está rodando: `docker ps | grep wallet-db`
2. Se não estiver, inicie: `docker-compose up -d`
3. Verifique as credenciais no arquivo `.env`
4. Confirme que `DATABASE_HOST` está correto:
   - Para desenvolvimento local: `localhost`
   - Para Docker: `postgres` (nome do serviço)

### Porta Já em Uso

**Problema**: `EADDRINUSE: address already in use :::3001`

**Soluções**:
1. Identifique o processo usando a porta:
   ```bash
   # Linux/Mac
   lsof -i :3001
   
   # Windows
   netstat -ano | findstr :3001
   ```
2. Encerre o processo ou altere a porta no `.env`

### Erro de Migrations do Prisma

**Problema**: `Migration failed` ou `Database schema is not in sync`

**Soluções**:
1. Verifique se o banco está acessível
2. Execute: `npm run prisma:generate`
3. Execute: `npm run prisma:migrate`
4. Se necessário, reset o banco (cuidado: apaga dados!):
   ```bash
   npx prisma migrate reset
   ```

### Erro de Autenticação no Frontend

**Problema**: `401 Unauthorized` ou tokens não funcionam

**Soluções**:
1. Verifique se `NEXT_PUBLIC_API_URL` está correto no `.env.local`
2. Limpe os cookies do navegador
3. Verifique se o backend está rodando na porta correta
4. Verifique os logs do backend para erros de validação de token

### Erro de CORS

**Problema**: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Soluções**:
1. Verifique se `FRONTEND_URL` no `.env` do backend corresponde à URL do frontend
2. Verifique se o frontend está usando a mesma URL configurada
3. Reinicie o servidor backend após alterar variáveis de ambiente

## 📄 Licença

MIT

---

**Desenvolvido com ❤️ seguindo as melhores práticas de desenvolvimento de software**
