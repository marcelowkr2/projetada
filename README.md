# Sistema de Gestão de Inventário Industrial

Sistema moderno para controle de estoque de matérias-primas, gestão de produtos e sugestão inteligente de produção baseado no saldo de insumos.

## 🚀 Tecnologias

### Backend
- **Java 21**
- **Spring Boot 3.2.2**
- **Spring Data JPA**
- **PostgreSQL 15**
- **Maven**
- **Lombok**

### Frontend
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Lucide React** (Ícones)
- **Axios** (API)
- **React Router Dom**

### Infraestrutura
- **Docker** & **Docker Compose** (PostgreSQL)

## 🛠️ Como Executar o Projeto

### Pré-requisitos
- Docker Desktop instalado e rodando
- Java 21 JDK
- Node.js 18+ e npm
- Maven instalado

### 1. Clonar o Repositório
```bash
git clone <url-do-seu-repositorio>
cd ProjetoProjetada
```

### 2. Configurar o Banco de Dados (Docker)
O banco de dados PostgreSQL roda via Docker na porta **5433** (para evitar conflitos locais).
```bash
docker-compose up -d
```

### 3. Executar o Backend
```bash
cd backend
mvn spring-boot:run
```
O servidor estará disponível em `http://localhost:8081`.

### 4. Executar o Frontend
```bash
cd frontend
npm install
npm run dev
```
Acesse `http://localhost:5173`.

## 📦 Estrutura do Projeto

- `/backend`: API RESTful com Spring Boot.
- `/frontend`: Aplicação SPA com React e Tailwind.
- `docker-compose.yml`: Configuração da infraestrutura de banco de dados.

## ✨ Funcionalidades

- **Dashboard**: Visão geral de métricas, estoque e receita potencial.
- **Gestão de Insumos**: CRUD completo de matérias-primas com alertas de estoque baixo.
- **Gestão de Produtos**: Cadastro de produtos com composição dinâmica de insumos.
- **Sugestão de Produção**: Algoritmo que calcula quanto de cada produto pode ser fabricado com base no estoque atual.
- **Interface Responsiva**: Design moderno e adaptável para dispositivos móveis e desktop.

## 📝 Licença
Este projeto é para fins educacionais e de demonstração técnica.
