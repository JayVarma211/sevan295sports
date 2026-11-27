UPDATE players
SET
  date_of_birth = COALESCE((SELECT pp.date_of_birth FROM player_profiles pp WHERE pp.user_id = players.user_id), date_of_birth),
  blood_group = COALESCE((SELECT pp.blood_group FROM player_profiles pp WHERE pp.user_id = players.user_id), blood_group),
  instagram = COALESCE((SELECT pp.instagram FROM player_profiles pp WHERE pp.user_id = players.user_id), instagram),
  emergency_contact_name = COALESCE((SELECT pp.emergency_contact_name FROM player_profiles pp WHERE pp.user_id = players.user_id), emergency_contact_name),
  emergency_contact_number = COALESCE((SELECT pp.emergency_contact_number FROM player_profiles pp WHERE pp.user_id = players.user_id), emergency_contact_number),
  jersey_number = COALESCE((SELECT pp.jersey_number FROM player_profiles pp WHERE pp.user_id = players.user_id), jersey_number),
  jersey_name = COALESCE((SELECT pp.jersey_name FROM player_profiles pp WHERE pp.user_id = players.user_id), jersey_name),
  sleeve_type = COALESCE((SELECT pp.sleeve_type FROM player_profiles pp WHERE pp.user_id = players.user_id), sleeve_type),
  tshirt_size = COALESCE((SELECT pp.tshirt_size FROM player_profiles pp WHERE pp.user_id = players.user_id), tshirt_size),
  track_pant_size = COALESCE((SELECT pp.track_pant_size FROM player_profiles pp WHERE pp.user_id = players.user_id), track_pant_size),
  role = COALESCE(
    (
      SELECT CASE lower(pp.playing_style)
        WHEN 'batsman' THEN 'batter'
        WHEN 'batter' THEN 'batter'
        WHEN 'bowler' THEN 'bowler'
        WHEN 'all-rounder' THEN 'all_rounder'
        WHEN 'all rounder' THEN 'all_rounder'
        WHEN 'all_rounder' THEN 'all_rounder'
        WHEN 'wicketkeeper' THEN 'wicketkeeper'
        WHEN 'wicket keeper' THEN 'wicketkeeper'
        ELSE NULL
      END
      FROM player_profiles pp
      WHERE pp.user_id = players.user_id
    ),
    role
  )
WHERE user_id IS NOT NULL
  AND EXISTS (SELECT 1 FROM player_profiles pp WHERE pp.user_id = players.user_id);

UPDATE players
SET
  name = COALESCE((SELECT u.name FROM users u WHERE u.id = players.user_id), name),
  email = COALESCE((SELECT u.email FROM users u WHERE u.id = players.user_id), email),
  phone = COALESCE((SELECT u.phone FROM users u WHERE u.id = players.user_id), phone),
  photo_url = COALESCE((SELECT u.avatar_url FROM users u WHERE u.id = players.user_id), photo_url)
WHERE user_id IS NOT NULL
  AND EXISTS (SELECT 1 FROM users u WHERE u.id = players.user_id);

UPDATE player_profiles
SET
  date_of_birth = COALESCE(date_of_birth, (SELECT p.date_of_birth FROM players p WHERE p.user_id = player_profiles.user_id)),
  blood_group = COALESCE(blood_group, (SELECT p.blood_group FROM players p WHERE p.user_id = player_profiles.user_id)),
  instagram = COALESCE(instagram, (SELECT p.instagram FROM players p WHERE p.user_id = player_profiles.user_id)),
  emergency_contact_name = COALESCE(emergency_contact_name, (SELECT p.emergency_contact_name FROM players p WHERE p.user_id = player_profiles.user_id)),
  emergency_contact_number = COALESCE(emergency_contact_number, (SELECT p.emergency_contact_number FROM players p WHERE p.user_id = player_profiles.user_id)),
  jersey_number = COALESCE(jersey_number, (SELECT p.jersey_number FROM players p WHERE p.user_id = player_profiles.user_id)),
  jersey_name = COALESCE(jersey_name, (SELECT p.jersey_name FROM players p WHERE p.user_id = player_profiles.user_id)),
  sleeve_type = COALESCE(sleeve_type, (SELECT p.sleeve_type FROM players p WHERE p.user_id = player_profiles.user_id)),
  tshirt_size = COALESCE(tshirt_size, (SELECT p.tshirt_size FROM players p WHERE p.user_id = player_profiles.user_id)),
  track_pant_size = COALESCE(track_pant_size, (SELECT p.track_pant_size FROM players p WHERE p.user_id = player_profiles.user_id)),
  playing_style = COALESCE(
    playing_style,
    (
      SELECT CASE p.role
        WHEN 'batter' THEN 'Batsman'
        WHEN 'bowler' THEN 'Bowler'
        WHEN 'all_rounder' THEN 'All-rounder'
        WHEN 'wicketkeeper' THEN 'Wicketkeeper'
        ELSE NULL
      END
      FROM players p
      WHERE p.user_id = player_profiles.user_id
    )
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE user_id IS NOT NULL;

INSERT INTO player_profiles (
  user_id,
  date_of_birth,
  blood_group,
  instagram,
  emergency_contact_name,
  emergency_contact_number,
  playing_style,
  jersey_number,
  jersey_name,
  sleeve_type,
  tshirt_size,
  track_pant_size,
  updated_at
)
SELECT
  p.user_id,
  p.date_of_birth,
  p.blood_group,
  p.instagram,
  p.emergency_contact_name,
  p.emergency_contact_number,
  CASE p.role
    WHEN 'batter' THEN 'Batsman'
    WHEN 'bowler' THEN 'Bowler'
    WHEN 'all_rounder' THEN 'All-rounder'
    WHEN 'wicketkeeper' THEN 'Wicketkeeper'
    ELSE NULL
  END,
  p.jersey_number,
  p.jersey_name,
  p.sleeve_type,
  p.tshirt_size,
  p.track_pant_size,
  CURRENT_TIMESTAMP
FROM players p
WHERE p.user_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM player_profiles pp WHERE pp.user_id = p.user_id);
