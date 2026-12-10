FROM alpine:3.25 as builder

COPY . /build
WORKDIR /build

RUN apk add nodejs npm
RUN npm install -g @angular/cli@21 --ignore-scripts
RUN npm i --legacy-peer-deps --ignore-scripts
RUN ng build --base-href / --configuration production

FROM nginx:1.31-alpine
MAINTAINER nmaas@lists.geant.org

ARG webdir=/usr/share/nginx/html

RUN mkdir -p ${webdir}/config
RUN apk add gettext

COPY --from=builder /build/build/app/ ${webdir}
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/config.template.json ${webdir}/config/config.template.json
COPY docker/run_portal.sh /scripts/run_portal.sh

RUN sed -i 's/\r$//' /scripts/run_portal.sh \
 && chmod +x /scripts/run_portal.sh \
 && chown -R nginx:nginx ${webdir} /var/cache/nginx /var/log/nginx

USER nginx

EXPOSE 9009

CMD /scripts/run_portal.sh && tail -f /dev/null
