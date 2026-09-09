-- Seed: Panchakarma treatment master (पंचकर्म तपशील rows from the register slip)
INSERT INTO treatment_master (name, name_marathi, description, default_rate, active)
SELECT * FROM (VALUES
    ('Abhyanga', 'अभ्यंग', 'Full body oil massage', 500.0, true),
    ('Swedan', 'स्वेदन', 'Herbal steam therapy', 300.0, true),
    ('Vaman', 'वमन', 'Therapeutic emesis', 2000.0, true),
    ('Virechan', 'विरेचन', 'Therapeutic purgation', 2000.0, true),
    ('Basti (Niruh/Anuvasan)', 'बस्ती (निरुह/अनुवासन)', 'Medicated enema', 800.0, true),
    ('Basti (Sthanik/Uttar/Kati/Janu/Manya/Hriday)', 'बस्ती (स्थानिक/उत्तर/कटी/जानू/मन्या/हृदय)', 'Local/regional basti', 700.0, true),
    ('Nasya (Sthanik/Sneh/Swed)', 'नस्य (स्थानिक/स्नेह/स्वेद)', 'Nasal administration therapy', 400.0, true),
    ('Yoni Dhawan/Dhupan/Pichu', 'योनी धावन/धूपन/पिचू', 'Gynaecological cleansing therapy', 400.0, true),
    ('Shirodhara (Kashay/Tail)', 'शिरोधारा (कषाय/तैल)', 'Continuous liquid stream on forehead', 900.0, true),
    ('Netratarpan', 'नेत्रतर्पण', 'Medicated ghee eye therapy', 600.0, true),
    ('Anyanya Karma', 'अन्यान्य कर्म', 'Other miscellaneous procedures', 300.0, true)
) AS t(name, name_marathi, description, default_rate, active)
WHERE NOT EXISTS (SELECT 1 FROM treatment_master);

-- Seed: Room rates (रुम तपशील)
INSERT INTO rooms (room_type, rate_per_day, active)
SELECT * FROM (VALUES
    ('SPECIAL', 1500.0, true),
    ('SEMI_SPECIAL', 1000.0, true),
    ('GENERAL_WARD', 500.0, true)
) AS r(room_type, rate_per_day, active)
WHERE NOT EXISTS (SELECT 1 FROM rooms);
