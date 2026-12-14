import { myDevices, type MyDevicesData } from "@/lib/app-api/admin-devices";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/devices/mine: the admin's own browsers and phones (the website's Settings, Devices signed in). */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<MyDevicesData> => myDevices(user));
