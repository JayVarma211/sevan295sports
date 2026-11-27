ALTER TABLE players ADD COLUMN email TEXT;
ALTER TABLE players ADD COLUMN phone TEXT;
ALTER TABLE players ADD COLUMN blood_group TEXT;
ALTER TABLE players ADD COLUMN instagram TEXT;
ALTER TABLE players ADD COLUMN jersey_number TEXT;
ALTER TABLE players ADD COLUMN jersey_name TEXT;
ALTER TABLE players ADD COLUMN sleeve_type TEXT;
ALTER TABLE players ADD COLUMN tshirt_size TEXT;
ALTER TABLE players ADD COLUMN track_pant_size TEXT;
ALTER TABLE players ADD COLUMN emergency_contact_name TEXT;
ALTER TABLE players ADD COLUMN emergency_contact_number TEXT;
ALTER TABLE players ADD COLUMN mca_registered INTEGER NOT NULL DEFAULT 0;

UPDATE players
SET email = (SELECT email FROM users WHERE users.id = players.user_id)
WHERE (email IS NULL OR email = '') AND user_id IS NOT NULL;

UPDATE players
SET phone = (SELECT phone FROM users WHERE users.id = players.user_id)
WHERE (phone IS NULL OR phone = '') AND user_id IS NOT NULL;
