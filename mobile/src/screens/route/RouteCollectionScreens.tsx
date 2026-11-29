import { RouteCollection } from '@/components/route/RouteCollection';

export const ActiveRoutesScreen = () => (
  <RouteCollection
    status="active"
    emptyTitle="Nenhuma rota em andamento"
    emptyDescription="Importe o arquivo da rota do dia na tela inicial."
  />
);

export const RouteHistoryScreen = () => (
  <RouteCollection
    status="finished"
    emptyTitle="Nenhuma rota finalizada"
    emptyDescription="As rotas aparecem aqui depois que você toca em “Finalizar rota”."
  />
);
