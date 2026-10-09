#!/usr/bin/env bash
# Uso: scripts/services.sh up | down | status
# Antes do "up", suba a infraestrutura: docker compose up -d
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGS="$ROOT/logs"

SERVICES=(
  "micro-auth:framework/target/auth-framework-1.0-SNAPSHOT.jar:8091"
  "micro-pet:framework/target/pet-framework-1.0-SNAPSHOT.jar:8092"
  "micro-booking:framework/target/booking-framework-1.0-SNAPSHOT.jar:8093"
  "micro-payment:framework/target/payment-framework-1.0-SNAPSHOT.jar:8094"
  "micro-notification:framework/target/notification-framework-1.0-SNAPSHOT.jar:8095"
  "micro-gateway:target/micro-gateway-1.0-SNAPSHOT.jar:8080"
)

up() {
  mkdir -p "$LOGS"
  for item in "${SERVICES[@]}"; do
    IFS=: read -r name jar port <<< "$item"
    echo "Compilando $name..."
    (cd "$ROOT/$name" && ./mvnw -B -q -ntp -DskipTests clean package)
    echo "Subindo $name na porta $port (log em logs/$name.log)"
    nohup java -jar "$ROOT/$name/$jar" > "$LOGS/$name.log" 2>&1 &
    echo $! > "$LOGS/$name.pid"
  done
  echo "Aguardando os serviços ficarem prontos..."
  for item in "${SERVICES[@]}"; do
    IFS=: read -r name _ port <<< "$item"
    for _ in $(seq 1 60); do
      if curl -sf "http://localhost:$port/actuator/health" > /dev/null; then
        echo "  $name: UP"
        continue 2
      fi
      sleep 1
    done
    echo "  $name: não respondeu, veja logs/$name.log"
  done
}

down() {
  for item in "${SERVICES[@]}"; do
    IFS=: read -r name _ _ <<< "$item"
    if [ -f "$LOGS/$name.pid" ]; then
      kill "$(cat "$LOGS/$name.pid")" 2> /dev/null && echo "$name parado" || true
      rm -f "$LOGS/$name.pid"
    fi
  done
}

status() {
  for item in "${SERVICES[@]}"; do
    IFS=: read -r name _ port <<< "$item"
    if curl -sf "http://localhost:$port/actuator/health" > /dev/null; then
      echo "$name ($port): UP"
    else
      echo "$name ($port): fora do ar"
    fi
  done
}

case "${1:-}" in
  up) up ;;
  down) down ;;
  status) status ;;
  *) echo "Uso: $0 up | down | status"; exit 1 ;;
esac
