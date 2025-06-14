# wordpress.Dockerfile

FROM wordpress:php8.2-apache

# Install Composer
RUN curl -sS https://getcomposer.org/installer | php && \
    mv composer.phar /usr/local/bin/composer

# Copy the plugin into the container
COPY ./optimizer-plugin /var/www/html/wp-content/plugins/optimizer

# Run composer install inside the plugin directory
RUN cd /var/www/html/wp-content/plugins/optimizer && \
    composer install --no-dev --optimize-autoloader
