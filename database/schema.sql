-- DriveSmart PH database (MySQL / MariaDB, works with XAMPP)
-- The server creates all of this automatically when it starts.
-- You can also import this file in phpMyAdmin (Import tab) if you prefer.

CREATE DATABASE IF NOT EXISTS drivesmart_ph CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE drivesmart_ph;

-- Accounts. The password and the security answer are never stored: only salted scrypt hashes.
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(24) NOT NULL,
  first_name VARCHAR(30) NOT NULL,
  last_name VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  security_question VARCHAR(120) NULL DEFAULT NULL,
  security_answer_hash VARCHAR(255) NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Login sessions (the browser keeps a random token in a cookie, we keep only its SHA-256 hash).
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (token_hash),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Simulator questions (loaded from database/questions.json the first time the server starts).
CREATE TABLE IF NOT EXISTS questions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  q_key CHAR(40) NOT NULL,
  module VARCHAR(20) NOT NULL,
  category VARCHAR(40) NOT NULL,
  question_text VARCHAR(500) NOT NULL,
  options TEXT NOT NULL,
  answer VARCHAR(100) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_questions_key (q_key),
  KEY idx_questions_module (module, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per round (10 scenarios) a user plays.
CREATE TABLE IF NOT EXISTS rounds (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  module VARCHAR(20) NOT NULL,
  status ENUM('in_progress','finished','abandoned') NOT NULL DEFAULT 'in_progress',
  total TINYINT UNSIGNED NOT NULL,
  score TINYINT UNSIGNED NULL DEFAULT NULL,
  percent TINYINT UNSIGNED NULL DEFAULT NULL,
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_rounds_user (user_id, module, status),
  CONSTRAINT fk_rounds_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Which questions were given in a round, and in what (shuffled) order the choices were shown.
CREATE TABLE IF NOT EXISTS round_questions (
  round_id INT UNSIGNED NOT NULL,
  position TINYINT UNSIGNED NOT NULL,
  question_id INT UNSIGNED NOT NULL,
  options_order TEXT NOT NULL,
  PRIMARY KEY (round_id, position),
  KEY idx_rq_question (question_id),
  CONSTRAINT fk_rq_round FOREIGN KEY (round_id) REFERENCES rounds (id) ON DELETE CASCADE,
  CONSTRAINT fk_rq_question FOREIGN KEY (question_id) REFERENCES questions (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Every answer a user gives. The AI Coach and Adaptive Practice are computed from this table.
CREATE TABLE IF NOT EXISTS answers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  round_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  module VARCHAR(20) NOT NULL,
  question_id INT UNSIGNED NOT NULL,
  category VARCHAR(40) NOT NULL,
  position TINYINT UNSIGNED NOT NULL,
  chosen VARCHAR(100) NULL DEFAULT NULL,
  is_correct TINYINT(1) NOT NULL,
  timed_out TINYINT(1) NOT NULL DEFAULT 0,
  time_ms INT UNSIGNED NOT NULL DEFAULT 0,
  answered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_answers_round_pos (round_id, position),
  KEY idx_answers_user (user_id, id),
  KEY idx_answers_question (question_id),
  CONSTRAINT fk_answers_round FOREIGN KEY (round_id) REFERENCES rounds (id) ON DELETE CASCADE,
  CONSTRAINT fk_answers_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Saved AI explanations, so the same question + answer does not call the AI again.
CREATE TABLE IF NOT EXISTS ai_explanations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  question_id INT UNSIGNED NOT NULL,
  chosen VARCHAR(100) NOT NULL DEFAULT '',
  explanation TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_expl (question_id, chosen),
  CONSTRAINT fk_expl_question FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Wrong-password locks. They are kept in the database (not in memory) so they also work when the app runs on several servers (Vercel).
CREATE TABLE IF NOT EXISTS login_locks (
  k VARCHAR(160) NOT NULL,
  n INT UNSIGNED NOT NULL DEFAULT 0,
  until_at BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (k)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
