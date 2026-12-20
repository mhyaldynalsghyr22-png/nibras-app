FROM node:24 AS client
WORKDIR /src
COPY client/package*.json ./client/
RUN cd client && npm install
COPY client ./client
RUN cd client && npm run build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY server ./server
COPY --from=client /src/client/dist ./server/wwwroot
RUN dotnet publish server -c Release -o /app
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
CMD ["sh", "-c", "dotnet server.dll --urls http://0.0.0.0:${PORT:-8080}"]
