# Blis API Gateway - MVP

## 📋 Descrição do Projeto

MVP do **Blis API Gateway** desenvolvido como teste técnico para a posição de **Senior Backend Engineer** na Blis AI.

Este projeto demonstra um gateway de normalização de voos que:
- ✅ Integra múltiplos provedores com formatos heterogêneos (ProviderA e ProviderB)
- ✅ Normaliza dados num contrato unificado
- ✅ Implementa workflow rigoroso: **search → price (com expiração) → book**
- ✅ Garante segurança com autenticação JWT, idempotência, rate limiting e validação
- ✅ Segue princípios SOLID e Clean Architecture

---

## 🏗️ Arquitetura

### Estilo Arquitetural

**Monolito Modular com Clean Architecture**

A arquitetura foi escolhida por oferecer:
- **Simplicidade**: Ideal para MVP, sem complexidade distribuída
- **Manutenibilidade**: Limites claros entre camadas
- **Evolução**: Fácil migração para microserviços se necessário

### Camadas

```
src/
├── domain/                # Camada de Domínio
│   ├── entities/          # Entidades do negócio
│   ├── value-objects/     # Value Objects
│   └── repositories/      # Interfaces de repositórios
│
├── application/          # Camada de Aplicação
│   ├── dtos/             # Data Transfer Objects
│   └── use-cases/        # Casos de uso (orquestração)
│
├── infrastructure/       # Camada de Infraestrutura
│   ├── database/         # Configuração TypeORM
│   ├── providers/        # Adapters dos providers
│   ├── repositories/     # Implementações dos repositórios
│   ├── guards/           # Guards de segurança
│   ├── decorators/       # Decorators customizados
│   └── interceptors/     # Interceptors (logging, etc)
│
├── presentation/         # Camada de Apresentação
│   └── controllers/      # Controllers REST
│
└── shared/               # Código compartilhado
    ├── utils/            # Utilitários
    ├── constants/        # Constantes
    └── exceptions/       # Filtros de exceção
```

### Princípios SOLID Aplicados

1. **Single Responsibility**: Cada classe tem uma única responsabilidade
   - `ProviderAAdapter`: Apenas normaliza ProviderA
   - `SearchFlightsUseCase`: Apenas orquestra busca de voos

2. **Open/Closed**: Aberto para extensão, fechado para modificação
   - Interface `IProviderAdapter` permite adicionar novos providers sem alterar código existente

3. **Liskov Substitution**: Implementações podem ser substituídas
   - Qualquer implementação de `ISearchSessionRepository` funciona no use case

4. **Interface Segregation**: Interfaces específicas e focadas
   - Repositórios têm apenas métodos necessários

5. **Dependency Inversion**: Depende de abstrações, não de implementações
   - Use cases dependem de interfaces, não de classes concretas

---

## 🚀 Instalação e Execução

### Pré-requisitos

- Node.js 18+
- PostgreSQL 15+
- Docker (opcional)

### Opção 1: Docker Compose (Recomendado)

```bash
# 1. Clone o repositório
cd blis-ai-backend-test

# 2. Copie o arquivo de ambiente
cp .env.example .env

# 3. Inicie os serviços
docker-compose up -d
```

### Opção 2: Instalação Local

```bash
# 1. Instale as dependências
npm install

# 2. Copie o arquivo de ambiente
cp .env.example .env

# 3. Execute em modo desenvolvimento
npm run start:dev
```

### Acesse a aplicação
```
API: http://localhost:3000
```

## 📚 Documentação da API

### Swagger UI

Acesse a documentação interativa completa em:
```
http://localhost:3000/api/docs

```
---

## 🔒 Controles de Segurança Implementados

### 1. Autenticação JWT (Mock)

**Onde**: `src/infrastructure/guards/jwt-auth.guard.ts`

**Por quê**: 
- Identifica e autentica clientes/usuários
- Previne acesso não autorizado
- Base para autorização granular futura

### 2. Idempotência

**Onde**: `src/infrastructure/decorators/idempotency-key.decorator.ts` e `BookFlightUseCase`

**Por quê**:
- Previne duplicação de reservas em caso de retry
- Essencial para operações financeiras
- Melhora experiência do usuário (pode reenviar sem medo)

**Como funciona**:
- Cliente envia header `Idempotency-Key: unique-value`
- Sistema verifica se já existe reserva com esta key
- Se existe, retorna a mesma reserva (idempotente)
- Se não existe, cria reserva

### 3. Rate Limiting

**Onde**: `@Throttle` decorators nos controllers

**Por quê**:
- Protege contra abuso e DDoS
- Garante fair usage de recursos
- Previne spam

**Limites configurados**:
- `/flights/search`: 10 req/min
- `/flights/price`: 20 req/min
- `/flights/book`: 5 req/min

### 4. Validação de Input

**Onde**: DTOs com `class-validator` em `src/application/dtos/`

**Por quê**:
- Previne injection attacks
- Garante dados consistentes
- Retorna erros claros (400 Bad Request)

### 5. Logging com PII Ofuscada

**Onde**: `src/infrastructure/interceptors/logging.interceptor.ts`

**Por quê**:
- Auxilia debugging e auditoria
- Protege dados sensíveis (LGPD/GDPR compliance)
- Permite troubleshooting sem expor PII

### Workflow & Validação

**Ordem Obrigatória**: `search → price → book`

**Implementação**:
1. **Search**: Cria `SearchSession` + `FlightOptions` + `Segments` + `FareFamilies`
2. **Price**: 
   - Valida que `flightOptionId` e `fareFamilyId` existem
   - Cria `PricedOption` com `expiresAt`
3. **Book**:
   - Valida que `pricedOptionId` existe e não expirou
   - Verifica `idempotency_key`
   - Cria `Booking` ou retorna existente

**Previne Uso Fora de Ordem**:
- Tentar price sem search válido → 404 Not Found
- Tentar book com preço expirado → 400 Bad Request
- Tentar book sem price → 400 Bad Request

### Resiliência

**Tratamento de Erros** (`shared/exceptions/http-exception.filter.ts`):
- Exception filter global captura todos os erros
- Retorna status codes apropriados (400, 404, 409, 500)
- Loga stack trace para debugging
- Retorna mensagens claras para o cliente

**Status Codes Utilizados**:
- `200 OK`: Search e Price bem-sucedidos
- `201 Created`: Booking criado
- `400 Bad Request`: Validação falhou, preço expirado
- `401 Unauthorized`: Token JWT inválido/ausente
- `404 Not Found`: Recurso não encontrado
- `409 Conflict`: Conflito de estado (se aplicável)
- `429 Too Many Requests`: Rate limit excedido
- `500 Internal Server Error`: Erro inesperado
---
