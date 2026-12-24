FROM dunglas/frankenphp:1-php8.4-bookworm AS php-base

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && install-php-extensions intl zip pdo_mysql pdo_pgsql

WORKDIR /app

FROM php-base AS composer-dependencies
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --no-scripts \
    --optimize-autoloader --prefer-dist

FROM node:24-bookworm-slim AS frontend-assets
WORKDIR /app
COPY package.json ./
COPY vite.config.js ./
COPY resources ./resources
COPY public ./public
RUN npm install --no-audit --no-fund \
    && npm run build

FROM php-base AS runtime
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY --from=composer-dependencies /app/vendor ./vendor
COPY . .
COPY --from=frontend-assets /app/public/build ./public/build

RUN mkdir -p storage/framework/cache storage/framework/sessions \
    storage/framework/views bootstrap/cache \
    && composer dump-autoload --no-dev --classmap-authoritative \
    && chown -R www-data:www-data storage bootstrap/cache /config/caddy /data/caddy \
    && setcap CAP_NET_BIND_SERVICE=+eip /usr/local/bin/frankenphp

COPY --chown=www-data:www-data Caddyfile /etc/frankenphp/Caddyfile

ENV PORT=80 \
    APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    QUEUE_CONNECTION=sync

USER www-data
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
