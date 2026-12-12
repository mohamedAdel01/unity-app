FROM node:22-alpine AS build

ARG NUXT_PUBLIC_API_URL=https://api.unity-clinics.cyou
ARG IS_WEB=1

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV NUXT_PUBLIC_API_URL=${NUXT_PUBLIC_API_URL}
ENV IS_WEB=${IS_WEB}

RUN corepack enable && corepack prepare pnpm@10.28.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml .npmrc* ./
COPY apps/mob-app/package.json ./apps/mob-app/
COPY shared/package.json ./shared/

RUN pnpm install --frozen-lockfile || pnpm install

COPY . .

RUN NODE_OPTIONS="--max-old-space-size=4096" pnpm --filter @unity/mob-app build

FROM node:22-alpine AS runner

WORKDIR /app

COPY --from=build /app/apps/mob-app/.output ./apps/mob-app/.output

ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=4000

EXPOSE 4000

CMD ["node", "apps/mob-app/.output/server/index.mjs"]
