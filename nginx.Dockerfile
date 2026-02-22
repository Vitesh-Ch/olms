FROM nginx:alpine

# Remove default config (optional)
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom Nginx config
COPY nginx/nginx.conf /etc/nginx/nginx.conf

# (Optional) Copy SSL certs
 COPY nginx/certs/ /etc/nginx/certs/

# (Optional) Copy static site files
# COPY static/ /usr/share/nginx/html/

EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]
