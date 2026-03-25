# Axoma RH - Frontend

Sistema de Recursos Humanos desenvolvido com React, TypeScript e Vite.

## 🚀 Tecnologias

- **React 19** - Biblioteca para construção de interfaces
- **TypeScript** - Superset JavaScript com tipagem estática
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Framework CSS utility-first
- **React Query (@tanstack/react-query)** - Gerenciamento de estado assíncrono e cache
- **React Router DOM** - Roteamento
- **Axios** - Cliente HTTP
- **Lucide React** - Biblioteca de ícones

## 📁 Estrutura de Pastas

```
src/
├── pages/          # Páginas da aplicação
│   ├── Login/      # Página de login
│   └── Dashboard/  # Página principal
├── context/        # Contextos React
│   └── AuthContext.tsx  # Contexto de autenticação
├── core/           # Componentes compartilhados
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Layout.tsx
│   ├── ProtectedRoute.tsx
│   ├── api.ts      # Configuração do Axios
│   └── index.ts
└── App.tsx         # Componente principal
```

## 🔐 Autenticação

O sistema utiliza **JWT (JSON Web Tokens)** com política de **refresh token**:

- **Access Token**: Armazenado no localStorage, usado para autenticar requisições
- **Refresh Token**: Usado para renovar o access token quando expirado
- **Interceptors Axios**: Renovação automática de tokens em requisições 401

### Fluxo de Autenticação

1. Login com email/senha
2. API retorna `accessToken` e `refreshToken`
3. Tokens são armazenados no localStorage
4. Requisições incluem automaticamente o `accessToken` no header `Authorization`
5. Quando o token expira (401), o sistema tenta renovar usando o `refreshToken`
6. Se a renovação falhar, o usuário é redirecionado para login

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:3000
```

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## 📝 Como Criar Novas Páginas

1. Crie uma pasta dentro de `src/pages/` com o nome da página
2. Crie um arquivo `index.tsx` dentro da pasta
3. Adicione a rota no `App.tsx`

Exemplo:

```tsx
// src/pages/Employees/index.tsx
import { Layout } from '../../core/Layout';

export const Employees = () => {
  return (
    <Layout>
      <h1>Funcionários</h1>
    </Layout>
  );
};
```

```tsx
// src/App.tsx - adicionar rota
<Route
  path="/employees"
  element={
    <ProtectedRoute>
      <Employees />
    </ProtectedRoute>
  }
/>
```

## 🔄 Consumindo API com React Query

```tsx
import { useQuery } from '@tanstack/react-query';
import { api } from '../../core/api';

const fetchData = async () => {
  const response = await api.get('/endpoint');
  return response.data;
};

export const MyComponent = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['myData'],
    queryFn: fetchData,
  });

  if (isLoading) return <div>Carregando...</div>;
  if (error) return <div>Erro ao carregar dados</div>;

  return <div>{/* Renderizar dados */}</div>;
};
```

## 🎨 Componentes Disponíveis

- **Button**: Botão com variantes (primary, secondary, outline)
- **Input**: Campo de entrada com label e mensagem de erro
- **Card**: Container com sombra e padding
- **Layout**: Layout padrão com navbar e área de conteúdo
- **ProtectedRoute**: HOC para proteger rotas autenticadas
