# Routes

App de rotas para entregadores de e-commerce (TCC – PUC Minas). O entregador importa o arquivo da rota do hub (.xlsx ou .csv), o backend monta o grafo de paradas com distâncias por via do OSRM, reordena as paradas a partir da posição atual com **vizinho mais próximo + 2-opt** e compara o resultado com a sequência original do hub.

```
routes/
├── backend/    API Node + Express + TypeScript
├── mobile/     App React Native (Expo) + React Native Paper
└── exemplos/   Planilha fictícia para testar a importação
```

## Como rodar

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev            # http://0.0.0.0:3333
```

### 2. App no Expo Go

```bash
cd mobile
npm install
npx expo install --fix # alinha as libs nativas com o SDK do seu Expo Go
npx expo start
```

Escaneie o QR code com o Expo Go. O celular e o computador precisam estar na mesma rede Wi-Fi. O app descobre sozinho o IP do computador (o mesmo do QR code) e usa a porta 3333. Só crie `mobile/.env` com `EXPO_PUBLIC_API_URL` se a API estiver em outra máquina. No Windows, libere a porta 3333 no firewall.

O projeto está no **Expo SDK 58**. O Expo Go da loja roda apenas o SDK mais recente; se o seu Expo Go pedir outra versão, rode `npx expo install expo@latest` e depois `npx expo install --fix`.

### Mapa (Google)

No Android, o mapa usa o Google Maps inclusive dentro do Expo Go, sem chave. A chave em `app.json` (`android.config.googleMaps.apiKey`) só é necessária quando você gerar um APK próprio. No iOS, o Expo Go só oferece o Apple Maps.

## Fluxo do app

1. **Login / Criar conta**.
2. **Início**: cabeçalho com menu (esquerda), "Bem-vindo, Nome" e Sair (direita). Cards com total de pacotes, entregues, a entregar, não entregues (recusa/ocorrência) e tempo de rota; mapa com a localização do motorista; escolha do critério (menor distância ou menor tempo) e campo de importação.
3. Ao importar, o mapa mostra um balão numerado por parada (cor = situação) e o traçado da rota.
4. **Paradas da rota**: ordem otimizada e número da parada do hub em destaque, endereço, `+` para mais informações, "À caminho" (marca a parada e abre o WhatsApp do cliente com a mensagem pronta) e botão de telefone. Tocar no card abre os detalhes, com Navegar, Entregue e Não entregue (recusa/ocorrência).
5. **Reordenar daqui**: reotimiza só as paradas pendentes a partir da posição atual.
6. **Finalizar rota** envia para o **Histórico de rota**. **Rotas em atividade** lista as abertas.

## Arquitetura e padrões

**Backend** (`backend/src`)

| Camada | Arquivos | Padrão |
|---|---|---|
| Composition root | `container.ts` | Injeção de dependência manual: só aqui se instanciam classes concretas |
| HTTP | `*Controller.ts`, `app.ts` | Controllers finos; validação com Zod; erros centralizados em `errorHandler` |
| Aplicação | `RouteService`, `AuthService`, `UserService` | Casos de uso |
| Algoritmo | `modules/routing` | **Strategy** (`TourConstructor`, `TourImprover`), pipeline em `RouteOptimizer` |
| Grafo viário | `OsrmClient`, `HaversineProvider` | Interface `RoutingProvider` + **Decorator** `FallbackRoutingProvider` (se o OSRM cair, usa estimativa) |
| Persistência | `JsonCollection`, `*Repository` | **Repository**: trocar JSON por um banco não mexe nos serviços |
| Importação | `SpreadsheetReader`, `ColumnMapper`, `RouteFileParser`, `StopGrouper` | Uma responsabilidade por classe |

**Mobile** (`mobile/src`)

| Pasta | Conteúdo |
|---|---|
| `theme/` | Tokens (cores, espaçamentos), tema do Paper e `globalStyles` compartilhado |
| `core/` | `ApiClient` (token, timeout, erros), `SessionStorage` (SecureStore), `createSafeContext` |
| `services/` | Classes de serviço instanciadas uma vez em `services/index.ts` |
| `contexts/` | Auth, rota atual e feedback (Snackbar) |
| `hooks/` | `useAsyncAction` (loading + erro em um lugar só), `useStopActions` (ações reaproveitadas na lista e nos detalhes), `useForm`, `useElapsedTime`, `useCurrentLocation` |
| `domain/` | Regras sem UI: situação das paradas (rótulo/cor/ícone em uma única tabela), resumo da rota |
| `components/` | Componentes globais (`StatCard`, `StopCard`, `RouteMap`, `UserForm`…) |
| `screens/` | Telas finas que só compõem componentes e hooks |

Exemplos de não repetição: o mesmo `UserForm` serve para criar conta e para "Cadastro"; "Rotas em atividade" e "Histórico" são o mesmo `RouteCollection` com status diferente; o menu lateral é gerado a partir de um array.

## API

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` · `/auth/login` | Retorna `{ token, user }` |
| GET/PUT | `/users/me` | Ler/editar cadastro |
| POST | `/routes/import` | multipart: `file`, `originLat`, `originLng`, `criterion` |
| GET | `/routes?status=active\|finished` | Listar rotas |
| GET | `/routes/:id` | Detalhe |
| PATCH | `/routes/:id/stops/:stopId` | `{ status, failureReason? }` |
| POST | `/routes/:id/reoptimize` | `{ lat, lng }` |
| POST | `/routes/:id/finish` | Finalizar |

### Colunas aceitas na planilha

Os cabeçalhos são comparados sem acento e sem espaço, e a primeira aba é lida. Obrigatórias: **endereço, latitude, longitude**. Opcionais: sequência/parada, número, bairro, cidade, CEP, pedido/tracking, destinatário, telefone, complemento, observação. Linhas com a mesma sequência viram uma parada com vários pacotes (RF02). Os nomes aceitos estão em `backend/src/modules/routes/import/ColumnMapper.ts`; se a exportação do hub usar outro nome, basta incluí-lo lá. CSV com `;` ou `,` e decimal com vírgula funcionam.

## Experimento do TCC

```bash
cd backend
npm run experiment -- ../exemplos/rota-exemplo.csv -19.94 -44.05 10 42
```

Para a rota, calcula D (km) e T (min) da sequência do hub e da reordenada sobre a **mesma matriz**, ΔD e ΔT, e a lacuna até o ótimo em subconjuntos sorteados de até 9 paradas (enumeração exata, semente fixa). Cada execução acrescenta uma linha em `experiment-results.csv`; com várias rotas completas, as colunas `hubKm` e `reordKm` alimentam o teste de Wilcoxon (ex.: `scipy.stats.wilcoxon(hub, reord, alternative="greater")`).

### OSRM próprio (recomendado para o experimento)

O servidor público do OSRM é para testes e limita requisições e tamanho de matriz. Para resultados reprodutíveis:

```bash
wget https://download.geofabrik.de/south-america/brazil/sudeste-latest.osm.pbf
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-extract -p /opt/car.lua /data/sudeste-latest.osm.pbf
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-partition /data/sudeste-latest.osrm
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-customize /data/sudeste-latest.osrm
docker run -t -p 5000:5000 -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-routed --algorithm mld --max-table-size 500 /data/sudeste-latest.osrm
```

E no `.env` do backend: `OSRM_URL=http://localhost:5000`.

Quando o OSRM não responde, a API usa uma estimativa por linha reta e o app avisa isso no card de comparação. Para o experimento, descarte rotas cuja `fonteMatriz` seja `haversine`.
