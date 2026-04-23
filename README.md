# 🚀 AI Local Agent System (Experimental)

Sistema experimental de inteligência artificial rodando localmente, combinando **Electron + React + Python (FastAPI)** com suporte a **LLMs offline** e execução de ferramentas (agents).

A proposta é simular um ambiente semelhante ao ChatGPT, porém com **controle total local**, incluindo execução de comandos, leitura de arquivos e integração com o sistema.

---

## 🧠 Sobre o Projeto

Este projeto explora a construção de um **Agent AI local**, capaz de:

* Conversar em linguagem natural
* Executar comandos no sistema
* Ler e interpretar arquivos do workspace
* Retornar respostas em streaming (tempo real)
* Integrar com modelos locais via LM Studio

⚠️ **Status:** Experimental
Focado em testes de arquitetura, performance e UX.

---

## 🏗️ Arquitetura

```
Frontend (Electron + React)
        ↓
Streaming API (Fetch)
        ↓
Backend (FastAPI - Python)
        ↓
Agent Engine
        ↓
LLM Local (LM Studio / Gemma / etc)
        ↓
Ferramentas (Terminal, Files, etc)
```

---

## ⚙️ Tecnologias

### Frontend

* React
* Zustand (state management)
* Electron (desktop app)
* Streaming UI (chat em tempo real)

### Backend

* FastAPI
* Python
* StreamingResponse (chunked responses)

### IA

* LM Studio
* Modelos locais (ex: Gemma, Mistral, etc)
* Sistema de Agents

---

## 🔥 Funcionalidades

### 💬 Chat com Streaming

* Respostas em tempo real
* Renderização incremental

### 🧩 Agents (Ferramentas)

* Execução de comandos (terminal)
* Leitura de arquivos
* Respostas estruturadas

### 📁 Workspace Awareness

* IA consegue acessar arquivos do projeto

### ⛔ Cancelamento (Stop)

* Interrompe geração em tempo real

### 📊 Métricas

* Tokens gerados
* Tempo de resposta (ms)

---

## 🧪 Tipos de Resposta Suportados

* Texto simples
* Código (com syntax highlight)
* Terminal output
* Tabelas (Markdown)
* JSON estruturado

---

## 📦 Instalação

### 1. Clone o projeto

```bash
git clone https://github.com/seu-repo/ai-agent-system.git
cd ai-agent-system
```

---

### 2. Backend (Python)

```bash
cd backend
pip install -r requirements.txt

uvicorn main:app --reload
```

Servidor rodando em:

```
http://127.0.0.1:8000
```

---

### 3. Frontend (Electron + React)

```bash
cd frontend
npm install
npm run dev
```

---

## 🔌 Integração com LLM

Certifique-se de ter um modelo rodando via:

* LM Studio
* Ollama (opcional)

Configurar endpoint no backend:

```python
LLM_URL = "http://localhost:1234/v1/chat/completions"
```

---

## 🧠 Como Funciona o Agent

1. Usuário envia mensagem
2. Backend analisa intenção
3. Decide:

   * Responder direto
   * Executar ferramenta
4. Retorna stream com eventos:

```json
{ "type": "start", "mode": "tool" }
{ "type": "chunk", "data": "..." }
{ "type": "terminal", "output": "..." }
{ "type": "done" }
```

---

## 🎨 UI Features

* Chat estilo ChatGPT
* Renderização de código
* Terminal visual
* Indicador "Pensando..."
* Stop generation
* Metadados (tokens + tempo)

---

## ⚠️ Limitações

* Sistema ainda instável
* Agents podem executar comandos perigosos
* Sem sandbox completo (cuidado)
* Dependente de LLM local

---

## 🔐 Segurança

⚠️ **IMPORTANTE:**

Este projeto pode executar comandos no sistema.

**NÃO utilize em ambiente crítico.**

Recomendações:

* Rodar em ambiente isolado
* Revisar comandos antes de executar
* Adicionar sandbox futuramente

---

## 🛠️ Roadmap

* [ ] Sistema de plugins de agents
* [ ] Memória persistente
* [ ] Melhor parsing de respostas
* [ ] UI mais avançada
* [ ] Multi-agent orchestration
* [ ] Logs detalhados
* [ ] Sistema de permissões

---

## 📄 Licença

MIT

---

## 💡 Objetivo do Projeto

Explorar o futuro de:

* Agents autônomos
* IA local
* Automação inteligente
* Sistemas híbridos humano + máquina
