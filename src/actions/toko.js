"use server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { run, UserError } from "@/lib/errors";
import { getActiveTemplate } from "@/lib/queries";
import { assertUser } from "@/lib/session";
import { text } from "@/lib/validasi";

export async function setFavorite(templateId, wanted) {
  return run(async () => {
    const viewer = await assertUser();
    if (viewer.isAdmin) throw new UserError("Simpan template hanya untuk akun pembeli.");
    const id = text(templateId, "Template");
    if (wanted) {
      if (!(await getActiveTemplate(id))) throw new UserError("Template ini sudah tidak dijual.");
      await db
        .insert(favorites)
        .values({ userId: viewer.id, templateId: id })
        .onConflictDoNothing();
    } else {
      await db
        .delete(favorites)
        .where(and(eq(favorites.userId, viewer.id), eq(favorites.templateId, id)));
    }
  });
}
