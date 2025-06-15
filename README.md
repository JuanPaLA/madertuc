# Madertuc Optimizer – Entorno de Desarrollo Local

Esta guía te ayudará a configurar y ejecutar el sistema **Madertuc Optimizer**, compuesto por un plugin de WordPress y un servicio Flask, utilizando Docker.

---

## 🛠️ Requisitos Previos

Asegúrate de tener instalados los siguientes programas:

1. [Docker](https://docs.docker.com/get-docker/)
2. [Git](https://git-scm.com/)

---

## 🚀 Primeros Pasos

Sigue estos pasos para clonar y levantar el proyecto localmente:

1. Clona este repositorio:
   ```bash
   git clone <URL-del-repositorio>
   ```

2. Entra al directorio raíz del proyecto:
   ```bash
   cd madertuc-optimizer
   ```

3. Ejecuta los contenedores con Docker Compose:
   ```bash
   docker-compose up --build
   ```

4. Abre tu navegador y entra a:
   ```
   http://localhost:8080/wp-admin/
   ```

5. Inicia sesión con:
    - **Usuario:** `root`
    - **Contraseña:** `root`

6. Ve a la sección **Plugins** y activa el plugin `optimizer`.

7. Luego entra en **Ajustes > Enlaces permanentes** y haz clic en **Guardar cambios** (esto actualiza las reglas de URLs).

8. Finalmente, accede a la funcionalidad del plugin en:
   ```
   http://localhost:8080/optimizer/create
   ```

---

## 🧪 Notas de Desarrollo

Durante el desarrollo, los cambios en el código del plugin (`optimizer-plugin`) se reflejan inmediatamente en WordPress gracias al archivo `docker-compose.override.yml`.

Asegúrate de tener un archivo `.env` en la raíz con el siguiente contenido:

```env
PLUGIN_PATH=./optimizer-plugin
```

Esto hace que Docker Compose monte tu carpeta local del plugin dentro del contenedor de WordPress en tiempo real.

---

## 📦 Despliegue

Para producción, solo se usa el archivo base `docker-compose.yml`, y el plugin se copia directamente a la imagen durante el build.

Para correrlo en modo producción sin overrides:
```bash
docker-compose -f docker-compose.yml up --build
```
