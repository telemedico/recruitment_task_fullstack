FROM php:8.2-apache

WORKDIR /var/www/html

# We are now on a newer Debian version (via php:8.2), so standard repos work fine.
RUN apt-get update -y && apt-get upgrade -y
RUN apt-get install -y git curl zip libzip-dev unzip

# Install PHP extensions required for Composer and modern frameworks
RUN docker-php-ext-install zip

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Note: If Node 16 fails on this newer Debian, try changing 16.x to 18.x
RUN curl -sL https://deb.nodesource.com/setup_16.x | bash -
RUN apt-get install -y nodejs

COPY . .

USER root

RUN npm install

RUN composer install

RUN mkdir -p /var/www/html/public/build
RUN chown -R www-data:www-data /var/www

RUN npm run build

COPY ./000-default.conf /etc/apache2/sites-available/

RUN a2enmod rewrite

# 'service restart' is not needed/functional in a Dockerfile build step.
# The container starts Apache automatically.

USER www-data

EXPOSE 80 443