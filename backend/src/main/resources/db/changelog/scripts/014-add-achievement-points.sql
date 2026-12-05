-- Svako dostignuce nosi poene. Zbir poena osvojenih dostignuca odredjuje nivo igraca (UserLevel).
-- Poeni dostignuca nisu bodovi kojima se placaju ture (users.points_balance) i nikad se ne trose.
ALTER TABLE achievements
    ADD COLUMN points INT NOT NULL;
