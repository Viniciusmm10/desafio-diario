
# Desafio do Dia - Backend

API RESTful construída com Firebase Cloud Functions e Firestore.

## Como rodar localmente (Emulator)

1. Entre na pasta functions e instale as dependências:
   ```bash
   cd functions
   npm install
   ```

2. Volte para a raiz do backend e inicie os emuladores:
   ```bash
   cd ..
   npm run serve
   # OU
   firebase emulators:start --only functions
   ```

## Estrutura

- `functions/src/`: Código TypeScript da API.
- `firebase.json`: Configuração do Firebase.
