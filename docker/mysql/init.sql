CREATE DATABASE IF NOT EXISTS sevenbox_usuarios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sevenbox_peliculas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sevenbox_resenas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON sevenbox_usuarios.* TO 'sevenbox'@'%';
GRANT ALL PRIVILEGES ON sevenbox_peliculas.* TO 'sevenbox'@'%';
GRANT ALL PRIVILEGES ON sevenbox_resenas.* TO 'sevenbox'@'%';
FLUSH PRIVILEGES;
