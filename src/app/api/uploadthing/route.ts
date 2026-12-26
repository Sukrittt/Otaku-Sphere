import { createRouteHandler } from "uploadthing/next";

import { ourFileRouter } from "./core";

// uploadthing 7 wants one token instead of the separate secret and app id.
const token = Buffer.from(
  JSON.stringify({
    apiKey: process.env.UPLOADTHING_SECRET,
    appId: process.env.UPLOADTHING_APP_ID,
    regions: ["sea1"],
  })
).toString("base64");

// Export routes for Next App Router
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
  config: { token },
});
