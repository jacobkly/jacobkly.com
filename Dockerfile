FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# nginx's defaults break /projects without its last slash and never show 404.html.
COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 8080;
    root /usr/share/nginx/html;
    server_tokens off;
    absolute_redirect off;
    error_page 404 /404.html;

    location /_astro/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    location = /resume.pdf {
        add_header Cache-Control "no-cache";
        add_header Content-Disposition 'inline; filename="Jacob_Klymenko_Resume.pdf"';
    }
    location = /jacob_klymenko_resume.pdf {
        return 301 /resume.pdf;
    }
}
EOF
EXPOSE 8080
