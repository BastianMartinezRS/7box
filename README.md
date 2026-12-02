# 🎬 7box

> Aplicación web Full-Stack (Spring Boot + React) para explorar películas, ver tráilers embebidos, escribir reseñas de la comunidad y gestionar colecciones cinematográficas personales con autenticación JWT y control de acceso por roles.

---

## ✨ Características Principales

### Frontend (`React + Vite + Bootstrap 5`)
- **Catálogo Dinámico y Filtro por Género:** Carruseles horizontales responsivos (*Catálogo*, *Recomendadas Para Ti*, *Mejor Valoradas*), filtro dinámico por género y buscador en tiempo real por **título o director**.
- **Detalles, Tráiler Embebido y Reseñas:** Modal interactivo con sinopsis, ficha técnica, calificación IMDb, promedio de la comunidad 7box, reproductor embebido de YouTube (`embed`) y CRUD completo de reseñas escritas.
- **Colección Personal (`Mi Perfil`):**
  - Clasificación en *Vistas*, *Por ver (Watchlist)*, *Abandonadas* y *No me gustaron*.
  - **Top 4 Favoritas** fijables por usuario.
  - Estadísticas personales (vistas, por ver, tiempo total visto, promedio personal y género favorito).
  - Puntuación personal independiente de `1` a `5` estrellas.
- **Gestión de Sesión y Seguridad en Frontend:**
  - Persistencia mediante token **JWT** (`token_7box`) validado contra `GET /api/auth/me` al recargar la página.
  - Rutas protegidas (`ProtectedRoute`) y panel exclusivo `/admin` (`AdminPanel`) restringido a `ROLE_ADMIN`.
  - Cambio de contraseña desde la barra de navegación y notificaciones *toast* de confirmación.
  - Diseño adaptado para móviles (grilla de 2 columnas en perfil, controles táctiles y tablas responsivas).

### Backend (Repositorios de Microservicios independientes — `Spring Boot 3.5 + Spring Cloud Gateway + JPA + Security`)
Cada servicio vive en su propio repositorio hermano dentro del mismo directorio padre (`../`):
- **`7box-api-gateway` (`:8080`):** Puerta de entrada única con **Spring Cloud Gateway** que enruta `/api/auth/**`, `/api/admin/usuarios/**`, `/api/peliculas/**` y `/api/resenas/**`.
- **`7box-usuarios-service` (`:8081`):** Autenticación JWT, registro, cambio de clave y gestión de usuarios/roles (`sevenbox_usuarios`).
- **`7box-peliculas-service` (`:8082`):** Catálogo de películas, listas personales (*Vistas*, *Por ver*, *Abandonadas*, *No me gustaron*), calificaciones y Top 4 favoritas (`sevenbox_peliculas`).
- **`7box-resenas-service` (`:8083`):** Reseñas de la comunidad con validación remota de películas vía `RestClient` (`sevenbox_resenas`).

---

## 🛠️ Tecnologías

### Backend
- **Java 21**, **Spring Boot 3.5.7** & **Spring Cloud 2025.0.0** (`Gateway`, `Web`, `Data JPA`, `Security`, `Validation`, `Actuator`)
- **MySQL 8.4** (bases independientes por microservicio en Docker/EC2) & **H2 Database** (desarrollo local y pruebas)
- **JJWT (`0.12.6`)** para generación y verificación stateless de tokens JWT
- **Springdoc OpenAPI (`2.8.8`)** para Swagger UI en cada microservicio
- **JUnit 5 / MockMvc / Spring Security Test** para pruebas por servicio
- **Docker & Docker Compose** (un `Dockerfile` por microservicio y `compose.yaml`)

### Frontend
- **React 19** + **Vite 8** + **React Router DOM 7**
- **Bootstrap 5** & **Bootstrap Icons** + **CSS3 personalizado**
- **Jasmine + Karma (`ChromeHeadless`)** & **Oxlint**

---

## 🔑 Credenciales de Prueba

| Rol | Usuario | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin` | `admin` | CRUD completo de películas, moderación de reseñas y gestión de usuarios (`/admin`) |
| **Usuario Regular** | `usuario` | `1234` | Exploración, listas personales, Top 4 favoritas, calificaciones, reseñas y cambio de clave |

> 💡 También puedes registrar usuarios nuevos (`ROLE_USER`) desde la pestaña **"Registrarse"** en `/login`.

---

## 🔗 Endpoints Principales de la API

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Público | Inicia sesión y retorna token JWT + rol |
| `POST` | `/api/auth/register` | Público | Registra un usuario `ROLE_USER` y retorna JWT |
| `GET` | `/api/auth/me` | Autenticado | Valida el JWT y retorna datos del usuario |
| `PUT` | `/api/auth/password` | Autenticado | Cambia la contraseña del usuario conectado |
| `GET` | `/api/peliculas` | Autenticado | Lista películas con estado/nota/favorita del usuario |
| `GET` | `/api/peliculas/{id}` | Autenticado | Obtiene el detalle de una película |
| `POST` | `/api/peliculas` | `ROLE_ADMIN` | Crea una nueva película |
| `PUT` | `/api/peliculas/{id}` | `ROLE_ADMIN` | Actualiza una película existente |
| `DELETE` | `/api/peliculas/{id}` | `ROLE_ADMIN` | Elimina una película |
| `PUT` | `/api/peliculas/{id}/perfil` | Autenticado | Actualiza estado, puntuación (`1–5`) o Top 4 favorita |
| `GET/POST` | `/api/peliculas/{id}/resenas` | Autenticado | Lista o publica reseñas de la película |
| `PUT/DELETE` | `/api/resenas/{id}` | Autor / `ADMIN` | Edita (autor) o elimina (autor o `ADMIN`) una reseña |
| `GET/PUT/DELETE` | `/api/admin/usuarios/**` | `ROLE_ADMIN` | Lista usuarios, cambia roles o elimina cuentas |

---

## 🚀 Instalación y Ejecución Local

### 1. Clonar los repositorios en una misma carpeta
```bash
git clone https://github.com/BastianMartinezRS/7box.git
git clone https://github.com/BastianMartinezRS/7box-api-gateway.git
git clone https://github.com/BastianMartinezRS/7box-usuarios-service.git
git clone https://github.com/BastianMartinezRS/7box-peliculas-service.git
git clone https://github.com/BastianMartinezRS/7box-resenas-service.git
```

### 2. Iniciar los Microservicios en local (sin Docker, con H2)
Cada servicio se ejecuta de forma independiente desde su carpeta:
```bash
cd 7box-usuarios-service && mvn spring-boot:run    # Puerto 8081 (Swagger: /swagger-ui.html)
cd 7box-peliculas-service && mvn spring-boot:run   # Puerto 8082 (Swagger: /swagger-ui.html)
cd 7box-resenas-service && mvn spring-boot:run     # Puerto 8083 (Swagger: /swagger-ui.html)
cd 7box-api-gateway && mvn spring-boot:run         # Puerto 8080 (Punto de entrada para el frontend)
```
- API unificada en `http://localhost:8080/api`

### 3. Iniciar el Frontend
```bash
cd 7box
npm install
npm run dev
```
- Aplicación disponible en `http://localhost:5173`
- Para apuntar a otro servidor (por ejemplo AWS EC2), copia `.env.development.local.example` a `.env.development.local` y configura `VITE_API_BASE_URL`.

### 4. Despliegue completo con Docker Compose (Frontend Nginx + Gateway + 3 Microservicios + MySQL)
Con los 5 repositorios clonados al mismo nivel:
```bash
cd 7box
cp .env.example .env   # opcional: personaliza claves, JWT_SECRET, INTERNAL_SECRET y TMDB_API_KEY
docker compose up --build -d
```
- Levanta **MySQL 8.4** (`sevenbox_usuarios`, `sevenbox_peliculas`, `sevenbox_resenas`), los 3 microservicios (`../7box-*-service`), **`api-gateway`** (`:8080`), **`adminer`** (visor web de BD en `/db/`) y **`frontend` con Nginx** (`:80`, haciendo proxy inverso de `/api` hacia `api-gateway` y `/db/` hacia `adminer`).
- En EC2, abre el puerto **HTTP (`80`)** en el Grupo de seguridad para acceder directo desde `http://TU_IP_PUBLICA_EC2` (y a MySQL visualmente desde `http://TU_IP_PUBLICA_EC2/db/`).
- En instancias `t3.micro` (1 GiB RAM), se recomienda crear un archivo *swap* de 2 GB antes de construir con Docker.

---

## 🧪 Pruebas y Calidad de Código

### Backend (pruebas independientes por microservicio)
```bash
cd 7box-usuarios-service && mvn test
cd 7box-peliculas-service && mvn test
cd 7box-resenas-service && mvn test
cd 7box-api-gateway && mvn test
```
Ejecuta las pruebas de contexto y de integración (`MockMvc`) en cada repositorio por separado.

### Frontend (20 pruebas unitarias en Jasmine + Karma)
```bash
npm test
npm run lint
npm run build
```
Ejecuta las pruebas unitarias en `ChromeHeadless` (reporte en `coverage/`), validación estática con `oxlint` y compilación de producción con Vite.
