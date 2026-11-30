-- Schéma PostgreSQL pour la plateforme de parrainage Club Informatique UGB 2026

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table des Filleuls
CREATE TABLE IF NOT EXISTS filleuls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prenom VARCHAR(100) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(50) NOT NULL UNIQUE,
    sexe VARCHAR(20),
    filiere VARCHAR(20) NOT NULL CHECK (filiere IN ('MASS', 'MPI')),
    code_consultation VARCHAR(50) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index pour recherche rapide et unicité
CREATE INDEX IF NOT EXISTS idx_filleuls_email ON filleuls(email);
CREATE INDEX IF NOT EXISTS idx_filleuls_telephone ON filleuls(telephone);
CREATE INDEX IF NOT EXISTS idx_filleuls_code ON filleuls(code_consultation);
CREATE INDEX IF NOT EXISTS idx_filleuls_filiere ON filleuls(filiere);

-- Table des Parrains
CREATE TABLE IF NOT EXISTS parrains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prenom VARCHAR(100) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(50) NOT NULL UNIQUE,
    formation VARCHAR(150) NOT NULL,
    niveau_etude VARCHAR(50) NOT NULL,
    ufr VARCHAR(150) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_parrains_email ON parrains(email);
CREATE INDEX IF NOT EXISTS idx_parrains_telephone ON parrains(telephone);
CREATE INDEX IF NOT EXISTS idx_parrains_niveau ON parrains(niveau_etude);

-- Table des Administrateurs
CREATE TABLE IF NOT EXISTS administrateurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_administrateurs_email ON administrateurs(email);

-- Table des Orientations
CREATE TABLE IF NOT EXISTS orientations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filleul_id UUID NOT NULL UNIQUE REFERENCES filleuls(id) ON DELETE CASCADE,
    resultat TEXT NOT NULL,
    statut VARCHAR(50) DEFAULT 'en_attente',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orientations_filleul_id ON orientations(filleul_id);

-- Table des Configurations
CREATE TABLE IF NOT EXISTS configurations (
    id SERIAL PRIMARY KEY,
    cle VARCHAR(100) NOT NULL UNIQUE,
    valeur TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_configurations_cle ON configurations(cle);



-- Affectations aléatoires : un groupe par parrain, avec un code de groupe partagé
CREATE TABLE IF NOT EXISTS affectations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filleul_id UUID NOT NULL UNIQUE REFERENCES filleuls(id) ON DELETE CASCADE,
    parrain_id UUID NOT NULL REFERENCES parrains(id) ON DELETE CASCADE,
    groupe_code VARCHAR(40) NOT NULL,
    batch_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_affectations_parrain_id ON affectations(parrain_id);
CREATE INDEX IF NOT EXISTS idx_affectations_groupe_code ON affectations(groupe_code);
CREATE INDEX IF NOT EXISTS idx_affectations_batch_id ON affectations(batch_id);
