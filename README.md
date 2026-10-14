# PetStay

Atividade bimestral de Desenvolvimento Multiplataforma

## Sobre o projeto

**PetStay** é um ecossistema de microsserviços para gestão de um hotel/creche para pets. Donos cadastram seus animais, fazem reservas de hospedagem ou diárias de creche e contratam serviços adicionais (banho, tosa, passeio) por um app mobile em React Native. Funcionários acompanham a rotina dos hóspedes e administradores gerenciam o estabelecimento por uma área restrita.

## Problema que resolve

O estabelecimento tem uma capacidade máxima de animais por dia. Em datas concorridas (feriados, fim de ano), vários clientes tentam reservar as últimas vagas ao mesmo tempo. O sistema precisa garantir que a lotação nunca seja ultrapassada, sem travar a experiência do usuário.

## Perfis de acesso (ROLES)

| Role | O que pode fazer |
| --- | --- |
| **CLIENT** | Cadastrar pets, criar/cancelar reservas, contratar serviços adicionais, acompanhar status e histórico |
| **EMPLOYEE** | Ver agenda do dia, fazer check-in/check-out, marcar serviços como concluídos, registrar observações do pet |
| **ADMIN** | Definir capacidade diária, cadastrar serviços e preços, gerenciar usuários/funcionários, ver relatórios de ocupação e faturamento |

## Arquitetura

```
React Native (app)
        │
   API Gateway  (Spring Cloud Gateway — roteamento + validação JWT)
        │
 ┌──────┼───────────┬──────────────┬──────────────┐
Auth   Pet       Booking        Payment      Notification
Micro  Micro      Micro         Micro        Micro
                     │              ▲              ▲
                     └──── RabbitMQ ┴──────────────┘
```

- **Auth Service** — cadastro, login e emissão de JWT com as roles.
- **Pet Service** — CRUD de pets (espécie, porte, vacinas, observações de saúde).
- **Booking Service** — reservas, controle de capacidade por dia e serviços adicionais. É o núcleo transacional.
- **Payment Service** — pagamento simulado (aprovado/recusado).
- **Notification Service** — avisos ao cliente (reserva confirmada, pagamento recusado, pet pronto para retirada).
- **Banco** — MongoDB (replica set de um nó, para permitir transações), uma coleção por microsserviço.

## Fluxo assíncrono (RabbitMQ)

1. Cliente cria a reserva -> Booking Micro reserva a vaga e grava a reserva como `PENDING`.
2. Publica `BookingCreatedEvent` no RabbitMQ.
3. Payment Micro consome, processa o pagamento simulado e publica `PaymentApprovedEvent` ou `PaymentRejectedEvent`.
4. Booking Micro consome o resultado:
   - aprovado -> reserva `CONFIRMED`;
   - recusado -> reserva `CANCELLED` e a vaga é liberada.
5. Notification Micro consome os eventos e notifica o cliente.

O app recebe resposta imediata (reserva pendente) e o restante acontece em segundo plano.

## Requisitos da atividade

| Requisito | Onde aparece |
| --- | --- |
| Front-end React Native | App do cliente + telas de funcionário/admin |
| Backend Spring Boot | Todos os microsserviços |
| Gateway | Spring Cloud Gateway |
| Login com ROLES | Auth Service + JWT (CLIENT, EMPLOYEE, ADMIN) |
| Transação em banco | Criação de reserva + controle de capacidade |
| RabbitMQ | Reserva -> pagamento -> confirmação -> notificação |
| Fluxo assíncrono | Processamento de pagamento e notificações |
| Concorrência | Disputa pelas últimas vagas do dia |
| Área administrativa | Gestão de capacidade, serviços, usuários e relatórios |

## Backend

Cada microsserviço segue a estrutura da disciplina: um módulo `domain` em Java puro (regras de negócio e
interfaces) e um módulo `framework` com o Spring Boot (controllers, MongoDB, RabbitMQ). A organização, as rotas,
os eventos e as decisões de concorrência estão em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

| Serviço | Porta |
| --- | --- |
| `micro-gateway` (entrada do app) | 8080 |
| `micro-auth` | 8091 |
| `micro-pet` | 8092 |
| `micro-booking` | 8093 |
| `micro-payment` | 8094 |
| `micro-notification` | 8095 |

Requisitos: Java 21, Docker e (para o teste de carga)
```bash
docker compose up -d                 # MongoDB em replica set + RabbitMQ (painel em http://localhost:15672)
scripts/services.sh up               # compila e sobe os 6 serviços; logs em logs/
k6 run k6/concurrency-test.js        # disputa simultânea pelas últimas vagas de um dia
scripts/services.sh down
```

O banco começa vazio, só com um administrador (`admin@petstay.com`, senha `petstay123`; troque por `ADMIN_EMAIL` e
`ADMIN_PASSWORD`). O admin cadastra a equipe, os serviços e preços; os clientes criam a própria conta pelo app.

## App mobile (`mobile/`)

App em React Native com Expo (SDK 57) e Expo Router, seguindo o design de `PetStay.dc.html`: tema claro/escuro com paleta quente, fontes Fredoka, Nunito e JetBrains Mono. A partir de 900px de largura o app usa o layout de computador do design (site em colunas e painel com menu lateral); abaixo disso, o layout de celular.

O app conversa só com o Gateway (`http://<host>:8080`), que valida o JWT e repassa para os microsserviços. As
chamadas ficam em `mobile/src/api/` (uma função por rota) e o estado compartilhado (sessão, catálogo, vagas e o
acompanhamento da reserva) em `mobile/src/store/AppStore.tsx`.

No navegador, o JWT fica num cookie `HttpOnly` e `SameSite=Strict` (`petstay_token`) gravado pelo Auth Service no
login e apagado em `POST /auth/logout`: o JavaScript da página não tem acesso ao token. No celular o token vai em
memória no header `Authorization`. Em produção, com HTTPS, suba o Auth Service com `COOKIE_SECURE=true`.

```bash
docker compose up -d && scripts/services.sh up   # backend (veja acima)
cd mobile
npm install
npx expo start   # abra no Expo Go (Android/iOS) ou pressione "w" para a versão web
```

O endereço do Gateway é descoberto sozinho: no navegador usa o host da página e no Expo Go o IP da máquina que roda
o Expo. Para fixar outro, use `EXPO_PUBLIC_API_URL=http://192.168.0.10:8080 npx expo start`.

Primeiro uso: entre com o admin padrão (`admin@petstay.com` / `petstay123`), cadastre os serviços (hospedagem,
creche e adicionais) em "Visão geral" e a equipe em "Usuários". Os clientes criam a conta em "Criar conta", cadastram
os pets na própria área e reservam pelo calendário da home. A chave "simular pagamento recusado" envia
`simulateRejection` para o Payment Service recusar a cobrança.

| Role | Telas |
| --- | --- |
| Público (sem login) | Home: apresentação, serviços, calendário de vagas por mês e "como funciona"; login e cadastro |
| CLIENT | Reserva pelo calendário (pet, estadia, diárias, adicionais) com acompanhamento do pagamento; Início com pets (cadastrar, editar, remover), reservas (cancelar) e avisos |
| EMPLOYEE | Agenda do dia por data (check-in/check-out, adicionais concluídos e observações) |
| ADMIN | Visão geral (capacidade, KPIs, ocupação dos próximos 15 dias, serviços e preços) e Usuários (cadastrar e editar) |
