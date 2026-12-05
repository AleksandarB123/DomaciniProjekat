-- Bodovi se prenose kad gost potvrdi da je tura zavrsena (status COMPLETED):
-- guest_points = koliko je gost platio, host_points = koliko je domacin dobio
ALTER TABLE tour_requests
    ADD COLUMN guest_points INT         NULL,
    ADD COLUMN host_points  INT         NULL,
    ADD COLUMN completed_at DATETIME(6) NULL;
