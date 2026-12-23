-- Paket dan template pertama. Semuanya bisa diubah dari halaman admin.
INSERT INTO "packages" ("name", "price", "guest_limit", "photo_limit", "has_gift", "active_days") VALUES
  ('Hemat', 49000, 100, 3, false, 30),
  ('Lengkap', 99000, 1000, 15, true, 90),
  ('Premium', 179000, NULL, 40, true, 365);
--> statement-breakpoint
INSERT INTO "categories" ("name") VALUES ('Pernikahan');
--> statement-breakpoint
INSERT INTO "templates" ("id", "name", "description", "category_id", "design", "palette", "created_at")
SELECT t.id, t.name, t.description, c.id, t.design, t.palette, now() - t.urutan * interval '1 second'
FROM "categories" c, (VALUES
  ('melati', 'Melati', 'Rangkaian bunga melati di setiap sudut, dengan huruf tulisan tangan yang anggun. Cocok untuk acara siang atau di taman.', 'melati', 'sage', 0),
  ('senja', 'Senja', 'Matahari di garis cakrawala dan huruf besar yang tegas. Cocok untuk acara sore dengan gaya modern.', 'senja', 'terakota', 1),
  ('kawung', 'Kawung', 'Pinggiran motif batik kawung berwarna emas di atas latar gelap. Cocok untuk acara adat dan resepsi malam.', 'kawung', 'sogan', 2)
) AS t(id, name, description, design, palette, urutan)
WHERE c.name = 'Pernikahan';
