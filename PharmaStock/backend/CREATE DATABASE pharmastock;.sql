CREATE DATABASE pharmastock;
USE pharmastock;

-- Table des utilisateurs
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'medecin_travail', 'medecin_site', 'infirmiere') NOT NULL,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actif BOOLEAN DEFAULT TRUE,
    resetToken VARCHAR(255),
    resetTokenExpiration DATETIME
);

-- Table des médicaments
CREATE TABLE medicaments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    code VARCHAR(100) NOT NULL,
    lot VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    expiry DATE NOT NULL,
    qr_code VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table des transactions
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicament_id INT NOT NULL,
    quantity INT NOT NULL,
    user_id INT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medicament_id) REFERENCES medicaments(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table des notifications
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message TEXT NOT NULL,
    type ENUM('info', 'warning', 'danger') NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    user_id INT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insertion des données initiales
INSERT INTO users (nom, prenom, email, password, role) VALUES
('Admin', 'System', 'admin@pharmastock.com', '$2b$10$r3l6o7VkKkfLxZ8q9gQnP.E6zJkLmNpQrStUvWxYzAbCdEfGhIjKl', 'admin'),
('Martin', 'Dupont', 'm.dupont@entreprise.com', '$2b$10$r3l6o7VkKkfLxZ8q9gQnP.E6zJkLmNpQrStUvWxYzAbCdEfGhIjKl', 'medecin_travail'),
('Leroy', 'Marie', 'm.leroy@entreprise.com', '$2b$10$r3l6o7VkKkfLxZ8q9gQnP.E6zJkLmNpQrStUvWxYzAbCdEfGhIjKl', 'infirmiere');