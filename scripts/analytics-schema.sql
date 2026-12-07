CREATE TABLE IF NOT EXISTS dim_date (
  day DATE NOT NULL PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS dim_user (
  user_key TEXT NOT NULL PRIMARY KEY,
  joined_day DATE NOT NULL REFERENCES dim_date(day)
);

CREATE TABLE IF NOT EXISTS dim_activity (
  activity_key TEXT NOT NULL PRIMARY KEY,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('attendance', 'quiz_knowledge',
    'course_enrollment', 'lesson_completion', 'blind_box', 'wallet', 'leaderboard')),
  source_code TEXT NOT NULL,
  title TEXT NOT NULL,
  parent_key TEXT REFERENCES dim_activity(activity_key),
  counts_for_xp INTEGER NOT NULL CHECK (counts_for_xp IN (0, 1)),
  CHECK ((activity_type = 'lesson_completion') = (parent_key IS NOT NULL)),
  CHECK (activity_type = 'lesson_completion' OR counts_for_xp = 0)
);

CREATE TABLE IF NOT EXISTS fact_user_activity_day (
  day DATE NOT NULL REFERENCES dim_date(day),
  user_key TEXT NOT NULL REFERENCES dim_user(user_key),
  activity_key TEXT NOT NULL REFERENCES dim_activity(activity_key),
  activity_count BIGINT NOT NULL CHECK (activity_count > 0),
  enrollment_status TEXT CHECK (enrollment_status IN ('pending', 'approved', 'rejected')),
  box_cost_tenths BIGINT NOT NULL DEFAULT 0 CHECK (box_cost_tenths >= 0),
  credited_tenths BIGINT NOT NULL DEFAULT 0 CHECK (credited_tenths >= 0),
  debited_tenths BIGINT NOT NULL DEFAULT 0 CHECK (debited_tenths >= 0),
  PRIMARY KEY (day, user_key, activity_key)
);

CREATE TABLE IF NOT EXISTS fact_leaderboard_day (
  day DATE NOT NULL REFERENCES dim_date(day),
  board_key TEXT NOT NULL REFERENCES dim_activity(activity_key),
  participants BIGINT NOT NULL CHECK (participants >= 0),
  change_from_previous_day BIGINT NOT NULL,
  CHECK (board_key IN ('level', 'wealth', 'goals', 'pets')),
  PRIMARY KEY (day, board_key)
);

CREATE INDEX IF NOT EXISTS analytics_activity_day ON fact_user_activity_day (activity_key, day);
CREATE INDEX IF NOT EXISTS analytics_user_day ON fact_user_activity_day (user_key, day);
