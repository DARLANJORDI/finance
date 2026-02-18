# Controle Financeiro

Sistema de gerenciamento financeiro pessoal desenvolvido com React, Tailwind CSS e Supabase.

## 🚀 Tecnologias

- **React 19**
- **Vite**
- **Tailwind CSS** (via CDN)
- **Supabase** (Autenticação e Banco de Dados)
- **Recharts** (Gráficos)

## 🛠️ Configuração Local

1.  **Crie um repositório no GitHub** (sem README ou .gitignore).
2.  **Sincronize seu código local**:
    ```bash
    git init
    git add .
    git commit -m "feat: setup project for github and vercel"
    git branch -M main
    git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
    git push -u origin main
    ```
3.  **Entre na pasta**:
    ```bash
    cd controle-financeiro-pessoal
    ```

2.  **Instale as dependências**:
    ```bash
    npm install
    ```

3.  **Variáveis de Ambiente**:
    Crie um arquivo `.env.local` na raiz e adicione suas credenciais do Supabase:
    ```env
    VITE_SUPABASE_URL=sua-url-do-supabase
    VITE_SUPABASE_ANON_KEY=sua-chave-anon-do-supabase
    ```

4.  **Inicie o servidor de desenvolvimento**:
    ```bash
    npm run dev
    ```

## 🌐 Deploy na Vercel

Ao fazer o deploy na Vercel, certifique-se de configurar as seguintes **Environment Variables**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

O projeto já inclui um arquivo `vercel.json` para lidar com as rotas do Single Page Application (SPA).

## 🔒 Segurança

O projeto utiliza **Row Level Security (RLS)** no Supabase, garantindo que cada usuário autenticado tenha acesso apenas aos seus próprios dados de transações, categorias e configurações.
