FROM container-registry.oracle.com/graalvm/native-image:25 AS build

RUN microdnf install -y unzip findutils && microdnf clean all

WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
COPY domain/pom.xml domain/pom.xml
COPY framework/pom.xml framework/pom.xml
RUN --mount=type=cache,target=/root/.m2 \
    ./mvnw -B -q -Pnative -pl framework -am dependency:go-offline

COPY domain/src/ domain/src/
COPY framework/src/ framework/src/
RUN --mount=type=cache,target=/root/.m2 \
    ./mvnw -B -N install -DskipTests && \
    ./mvnw -B -Pnative -pl domain install -DskipTests && \
    ./mvnw -B -Pnative -pl framework native:compile -DskipTests

FROM debian:12-slim

RUN useradd --system --uid 10001 --no-create-home app

WORKDIR /app
COPY --from=build --chown=app:app /app/framework/target/notification-framework ./app

USER app
EXPOSE 8080
ENTRYPOINT ["/app/app"]
