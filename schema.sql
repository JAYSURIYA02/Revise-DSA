CREATE DATABASE IF NOT EXISTS revisedsa
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE revisedsa;

CREATE TABLE IF NOT EXISTS problems (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  leetcode_url VARCHAR(500) NOT NULL,
  topic VARCHAR(100) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  confidence ENUM('Low', 'Medium', 'High') NOT NULL,
  notes TEXT,
  next_revision_date DATE NOT NULL,
  last_revised_at DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_next_revision_date (next_revision_date),
  INDEX idx_confidence (confidence)
);
