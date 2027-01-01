ALTER TABLE subscriptions ADD COLUMN category TEXT NOT NULL DEFAULT ''
  CHECK(category IN ('', 'Развлечение', 'Софтуер', 'Облак', 'Фитнес', 'Комуникация', 'Обучение', 'Друго'));
