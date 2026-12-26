import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { getAuthSession } from "@/lib/auth";

const f = createUploadthing();

export const ourFileRouter = {
  // Cover images: only admins can add or edit anime.
  imageUploader: f({ image: { maxFileSize: "4MB" } })
    .middleware(async () => {
      const session = await getAuthSession();

      if (session?.user.role !== "ADMIN") {
        throw new UploadThingError("Unauthorized");
      }

      return { userId: session.user.id };
    })
    .onUploadComplete(() => {}),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
