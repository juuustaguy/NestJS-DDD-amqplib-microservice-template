FROM node:24.11.1
LABEL maintainers="Karachev Egor <karachevegor26@gmail.com>"

RUN npm i -g @nestjs/cli@latest
RUN apt-get update || apt-get update

WORKDIR /example-service/app

CMD npm run start:dev
