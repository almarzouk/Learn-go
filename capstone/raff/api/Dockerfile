FROM golang:1.27-alpine AS build
WORKDIR /src
# The modules change rarely, so they have a layer of their own.
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /raff .

FROM alpine:3.22
COPY --from=build /raff /usr/local/bin/raff
USER 10001
EXPOSE 8080
ENTRYPOINT ["raff"]
CMD ["serve"]
