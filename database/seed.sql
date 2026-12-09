-- DailyScope MySQL Seed Data

USE dailyscope;

-- Insert demo user (password: 'password123')
-- We store a pbkdf2_sha256 hash or update it on startup via init_db.py
INSERT INTO users (id, username, email, password_hash, full_name, created_at)
VALUES (
    1,
    'demo_aspirant',
    'aspirant@dailyscope.edu',
    'scrypt:32768:8:1$kGqKkZ0xWf7b9sQJ$8a98b47e5b224168cfb99dbdd0ebc7c88b02fc002829ce3a3a40498b598b0f443fb7bb4325a74e5ad57f8976bcf64fbdf3eb0b62e49c1ee90100f91eb709b0b4',
    'Alex Sharma',
    NOW()
) ON DUPLICATE KEY UPDATE id=id;

-- Insert preferences for demo user
INSERT INTO user_preferences (user_id, theme, notification_preferences)
VALUES (
    1,
    'light',
    '{"daily_digest": true, "quiz_reminders": true, "event_alerts": true}'
) ON DUPLICATE KEY UPDATE user_id=user_id;

-- Insert realistic current affairs quiz questions
INSERT INTO quiz_questions (id, question, option_a, option_b, option_c, option_d, correct_option, explanation, category, difficulty) VALUES
(1, 'Which country recently assumed the rotational Presidency of the G20 for the 2024–2025 cycle?', 'Brazil', 'South Africa', 'India', 'Indonesia', 'B', 'South Africa took over the rotational presidency of the G20, focusing on inclusive economic growth, sustainable development, and global governance reform.', 'International Affairs', 'medium'),
(2, 'The Aditya-L1 spacecraft launched by ISRO is designed to study which celestial entity from the Lagrange Point 1 (L1)?', 'The Moon', 'The Sun', 'Mars', 'Jupiter', 'B', 'Aditya-L1 is India\'s first dedicated solar mission placed around the Sun-Earth Lagrangian point L1 to continuously observe the solar atmosphere and solar wind.', 'Science and Technology', 'easy'),
(3, 'What is the primary objective of the Reserve Bank of India\'s \'Central Bank Digital Currency\' (CBDC) pilot known as the Digital Rupee?', 'To replace physical currency completely within 2 years', 'To provide an additional sovereign digital payment option alongside cash and UPI', 'To operate as a speculative crypto-asset', 'To facilitate only cross-border trade without domestic use', 'B', 'The e-Rupee is legal tender issued by the RBI in digital form, intended as a complementary digital sovereign currency fostering financial inclusion and settlement efficiency.', 'Economy and Finance', 'medium'),
(4, 'The term \'Loss and Damage Fund\' was a landmark outcome officially established at which international climate summit?', 'COP21 (Paris)', 'COP26 (Glasgow)', 'COP27 (Sharm el-Sheikh)', 'COP28 (Dubai)', 'C', 'COP27 in Sharm el-Sheikh reached a historic decision to establish and operationalize a dedicated Loss and Damage Fund to assist developing countries vulnerable to climate impacts.', 'Environment', 'medium'),
(5, 'Which Indian state launched the comprehensive \'Kalaignar Magalir Urimai Thogai\' financial assistance scheme for women heads of families?', 'Kerala', 'Tamil Nadu', 'Karnataka', 'Telangana', 'B', 'Tamil Nadu launched the flagship Kalaignar Magalir Urimai Thogai scheme granting monthly basic income to eligible women heads of families.', 'National Affairs', 'easy'),
(6, 'In the context of international maritime security, what is the strategic importance of the Bab-el-Mandeb Strait?', 'It connects the Baltic Sea with the North Sea', 'It connects the Red Sea to the Gulf of Aden and the Indian Ocean', 'It separates Greenland from Iceland', 'It is the main gateway between Black Sea and Mediterranean', 'B', 'The Bab-el-Mandeb Strait connects the Red Sea to the Gulf of Aden, serving as a critical choke point for global container shipping passing through the Suez Canal.', 'International Affairs', 'hard'),
(7, 'Which regulatory body in India monitors and formulates policy framework for Securities and Commodity Derivative Markets?', 'RBI', 'IRDAI', 'SEBI', 'PFRDA', 'C', 'The Securities and Exchange Board of India (SEBI) is the statutory regulator for securities and capital markets in India.', 'Economy and Finance', 'easy'),
(8, 'The James Webb Space Telescope (JWST) uses primarily which part of the electromagnetic spectrum to observe deep space objects?', 'Ultraviolet', 'Infrared', 'X-ray', 'Gamma Ray', 'B', 'JWST observes deep cosmos primarily in the near-infrared and mid-infrared spectrum to penetrate cosmic dust clouds and detect redshifted light from early galaxies.', 'Science and Technology', 'medium'),
(9, 'Under the Indian Constitution, the \'Writ of Habeas Corpus\' is issued primarily for which of the following purposes?', 'To quash an illegal administrative order', 'To prevent lower courts from exceeding jurisdiction', 'To secure release of a person unlawfully detained', 'To compel a public official to perform a statutory duty', 'C', 'Habeas Corpus literally means \'you may have the body\', issued to safeguard personal liberty against illegal detention or arrest.', 'Politics and Governance', 'easy'),
(10, 'Which country hosted the 2024 Summer Olympic Games?', 'United States (Los Angeles)', 'France (Paris)', 'Australia (Brisbane)', 'Japan (Tokyo)', 'B', 'The 2024 Summer Olympics (Games of the XXXIII Olympiad) were held in Paris, France.', 'Sports', 'easy'),
(11, 'What is the key target of the \'Kunming-Montreal Global Biodiversity Framework\' adopted by COP15?', 'Reaching Net Zero carbon emissions by 2040', 'Conserving at least 30% of global land, inland waters, and coastal and marine areas by 2030 (30x30 target)', 'Banning all plastic manufacturing worldwide by 2028', 'Converting 50% of agricultural lands to forests', 'B', 'The 30x30 target under the Kunming-Montreal Global Biodiversity Framework aims to protect 30% of the planet\'s land and oceans by 2030.', 'Environment', 'hard'),
(12, 'What does the abbreviation \'PM-PRANAM\' scheme relate to?', 'Promotion of Alternate Nutrients for Agriculture Management (balanced fertilizer usage)', 'Promotion of Rural Artisan Networking and Marketing', 'Prime Minister Road Access Network and Mobility', 'Solar power installations for rural schools', 'A', 'PM-PRANAM aims to encourage states to promote balanced fertilizer use and alternate fertilizers to protect soil health and reduce chemical fertilizer subsidies.', 'National Affairs', 'hard'),
(13, 'Which organization publishes the annual \'World Economic Outlook\' (WEO) report?', 'World Bank', 'International Monetary Fund (IMF)', 'World Trade Organization (WTO)', 'World Economic Forum (WEF)', 'B', 'The IMF produces the World Economic Outlook analysis containing global economic forecasts, GDP growth rates, and inflation trends.', 'Economy and Finance', 'medium'),
(14, 'What is \'Generative Adversarial Network\' (GAN) in Machine Learning?', 'A network of sensors deployed in space missions', 'A class of machine learning frameworks where two neural networks (Generator & Discriminator) compete with each other', 'A distributed ledger used in quantum cryptography', 'A protocol for peer-to-peer data storage', 'B', 'A GAN comprises a Generator and a Discriminator that train against each other to produce synthetic, realistic data samples.', 'Science and Technology', 'medium'),
(15, 'Who holds the record for winning the most Grand Slam Men\'s singles tennis titles as of 2024?', 'Roger Federer', 'Rafael Nadal', 'Novak Djokovic', 'Carlos Alcaraz', 'C', 'Novak Djokovic holds the record for the most Grand Slam men\'s singles titles (24 titles).', 'Sports', 'easy'),
(16, 'What does Article 280 of the Constitution of India deal with?', 'Election Commission', 'Finance Commission', 'National Commission for SCs', 'Union Public Service Commission', 'B', 'Article 280 provides for the constitution of the Finance Commission by the President of India every five years to recommend tax devolution.', 'Politics and Governance', 'medium')
ON DUPLICATE KEY UPDATE question=VALUES(question);

-- Insert sample bookmarks
INSERT INTO bookmarks (user_id, article_url, title, source, category, image_url, description, published_at) VALUES
(1, 'https://example.com/news/aditya-l1-solar-flares', 'Aditya-L1 Captures High-Energy X-Ray Flare Spectrograms at L1 Orbit', 'Science Daily Hub', 'Science and Technology', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600', 'ISRO solar observatory spacecraft records solar flare variations and coronal mass ejection signals from its halo orbit.', '2026-10-24 10:30:00'),
(1, 'https://example.com/news/rbi-monetary-policy-oct-2026', 'RBI Monetary Policy Committee Maintains Repo Rate Stance to Anchor Inflation', 'Economic Times Review', 'Economy and Finance', 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=600', 'The MPC unanimous decision keeps the repo rate stable while observing core inflation moderation and resilient domestic growth.', '2026-10-25 14:15:00'),
(1, 'https://example.com/news/cop-climate-resilience-agreements', 'Renewable Energy Capacity Expansion Speeds Ahead in Developing Economies', 'Global Environmental Wire', 'Environment', 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=600', 'Global clean energy investments hit historic highs with accelerated solar and wind power installations.', '2026-10-26 09:00:00')
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample rich-text notes
INSERT INTO notes (user_id, title, content, category, note_date) VALUES
(1, 'Monetary Policy Framework & RBI Tools Summary', '<h2>Monetary Policy Committee (MPC) Overview</h2><p>The Monetary Policy Committee is constituted under Section 45ZB of the amended RBI Act, 1934.</p><h3>Key Policy Instruments:</h3><ul><li><strong>Repo Rate:</strong> The interest rate at which RBI lends short-term money to commercial banks against government securities.</li><li><strong>Reverse Repo / SDF:</strong> Standing Deposit Facility allows absorption of liquidity without collateral.</li><li><strong>Cash Reserve Ratio (CRR):</strong> Percentage of net demand and time liabilities (NDTL) banks must maintain with RBI as cash balance.</li><li><strong>Statutory Liquidity Ratio (SLR):</strong> Mandatory holdings of specified liquid assets (primarily G-Secs).</li></ul><blockquote><em>Target:</em> CPI inflation target of 4% with a tolerance band of +/- 2%.</blockquote>', 'Economy and Finance', '2026-10-25'),
(1, 'ISRO Solar Mission: Aditya-L1 Key Facts', '<h2>Aditya-L1 Scientific Payloads</h2><p>India\'s first solar mission placed at Sun-Earth Lagrange Point 1 (~1.5 million km from Earth).</p><h3>Major Payloads:</h3><ul><li><strong>VELC (Visible Emission Line Coronagraph):</strong> Studies solar corona and coronal mass ejections.</li><li><strong>SUIT (Solar Ultraviolet Imaging Telescope):</strong> Images solar photosphere and chromosphere.</li><li><strong>SoLEXS & HEL1OS:</strong> Soft and hard X-ray spectrometers observing solar flare dynamics.</li><li><strong>ASPEX & PAPA:</strong> Study solar wind particles and composition.</li></ul>', 'Science and Technology', '2026-10-26')
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample quiz attempts
INSERT INTO quiz_attempts (id, user_id, score, total_questions, category, completed_at) VALUES
(1, 1, 4, 5, 'Science and Technology', '2026-10-25 18:30:00'),
(2, 1, 5, 5, 'Economy and Finance', '2026-10-26 20:10:00')
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample quiz responses
INSERT INTO quiz_responses (attempt_id, question_id, selected_option, is_correct) VALUES
(1, 2, 'B', 1),
(1, 8, 'B', 1),
(1, 14, 'B', 1),
(1, 1, 'C', 0),
(1, 4, 'C', 1),
(2, 3, 'B', 1),
(2, 7, 'C', 1),
(2, 13, 'B', 1),
(2, 16, 'B', 1),
(2, 12, 'A', 1)
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample calendar events
INSERT INTO calendar_events (user_id, title, description, event_date, completed) VALUES
(1, 'Revise Economic Survey Chapters 1-4', 'Focus on GDP growth trends, fiscal deficit, and balance of payments', '2026-10-27', 0),
(1, 'Attempt Weekly Current Affairs Mock Quiz', 'Take 25-question combined test covering National & International developments', '2026-10-28', 0),
(1, 'ISRO and Space Science Notes Preparation', 'Summarize recent satellite launches and deep space exploration programs', '2026-10-29', 0),
(1, 'Daily News Digest & Editorial Analysis', 'Read editorial columns from The Hindu & Indian Express', '2026-10-26', 1)
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample notifications
INSERT INTO notifications (user_id, title, message, type, is_read, created_at) VALUES
(1, 'Welcome to DailyScope!', 'Explore curated headlines, create rich-text study notes, and test your exam readiness with daily quizzes.', 'info', 0, '2026-10-26 08:00:00'),
(1, 'Daily Current Affairs Quiz Ready', 'Your current affairs quiz for today is available. Test your knowledge across multiple categories!', 'quiz', 0, '2026-10-27 06:00:00'),
(1, 'Upcoming Study Event', 'Reminder: "Revise Economic Survey Chapters 1-4" is scheduled for today.', 'event', 1, '2026-10-27 09:00:00')
ON DUPLICATE KEY UPDATE id=id;
