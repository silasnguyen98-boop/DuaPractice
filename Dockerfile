FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine AS runtime
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
RUN find /usr/share/nginx/html -type d -exec chmod 0755 '{}' +
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1
ENTRYPOINT []
CMD ["nginx", "-g", "daemon off;"]

FROM node:24-alpine AS auth
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && mkdir /data && chown node:node /data
COPY server ./server
COPY shared ./shared
COPY src/sqlDialectLessons.json src/lessonFeedbackChoices.json src/blindBoxSeries.json src/blindBoxCatalog.json src/duaStarterCatalog.json src/gardenCatalog.json src/duaPrices.json src/duaCurrency.mjs src/monthlyAttendanceRewards.mjs src/gardenBulk.mjs src/lessonDuaRewards.json ./src/
COPY src/courseSummaries.json src/experienceRules.json src/experienceCurve.mjs src/courseMembership.mjs ./src/
USER node
ENV PORT=3001 AUTH_DATABASE_PATH=/data/auth.sqlite
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3001/api/health || exit 1
CMD ["node", "server/auth.mjs"]
