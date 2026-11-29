PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS snacks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('Packaged Snacks', 'Street Food', 'Beverages', 'Sweet Snacks', 'Healthy Snacks')),
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  calories REAL NOT NULL CHECK (calories >= 0),
  protein REAL NOT NULL CHECK (protein >= 0),
  carbohydrates REAL NOT NULL CHECK (carbohydrates >= 0),
  total_fat REAL NOT NULL CHECK (total_fat >= 0),
  saturated_fat REAL NOT NULL CHECK (saturated_fat >= 0),
  sugar REAL NOT NULL CHECK (sugar >= 0),
  fiber REAL NOT NULL CHECK (fiber >= 0),
  sodium REAL NOT NULL CHECK (sodium >= 0),
  fruit_veg_pct REAL NOT NULL DEFAULT 0 CHECK (fruit_veg_pct >= 0 AND fruit_veg_pct <= 100),
  is_beverage INTEGER NOT NULL DEFAULT 0 CHECK (is_beverage IN (0, 1)),
  is_junk INTEGER NOT NULL DEFAULT 0 CHECK (is_junk IN (0, 1)),
  grade TEXT NOT NULL DEFAULT 'C' CHECK (grade IN ('A', 'B', 'C', 'D', 'E')),
  serving_size TEXT NOT NULL,
  standard_serving_label TEXT NOT NULL DEFAULT '100g',
  standard_serving_grams REAL NOT NULL DEFAULT 100 CHECK (standard_serving_grams > 0),
  texture_tags TEXT NOT NULL DEFAULT '[]',
  flavor_tags TEXT NOT NULL DEFAULT '[]',
  ingredients TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_snacks_name ON snacks(name);
CREATE INDEX IF NOT EXISTS idx_snacks_category ON snacks(category);
CREATE INDEX IF NOT EXISTS idx_snacks_grade ON snacks(grade);

CREATE TABLE IF NOT EXISTS swap_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_snack_id INTEGER NOT NULL,
  to_snack_id INTEGER NOT NULL,
  shared_tags TEXT NOT NULL DEFAULT '[]',
  priority INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (from_snack_id) REFERENCES snacks(id) ON DELETE CASCADE,
  FOREIGN KEY (to_snack_id) REFERENCES snacks(id) ON DELETE CASCADE,
  UNIQUE (from_snack_id, to_snack_id)
);

CREATE TABLE IF NOT EXISTS swap_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL DEFAULT 'anonymous',
  original_snack_id INTEGER NOT NULL,
  alternative_snack_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (original_snack_id) REFERENCES snacks(id) ON DELETE CASCADE,
  FOREIGN KEY (alternative_snack_id) REFERENCES snacks(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_swap_logs_user_created ON swap_logs(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS challenge_progress (
  user_id TEXT NOT NULL DEFAULT 'anonymous',
  day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 7),
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  completed_at TEXT,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS snack_hacks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  image_url TEXT NOT NULL,
  ingredients TEXT NOT NULL,
  preparation TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes > 0),
  cost_inr INTEGER NOT NULL DEFAULT 25 CHECK (cost_inr >= 0),
  convenience TEXT NOT NULL
);
