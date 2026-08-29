import { a as isAdminEmail } from "./access-kecyWv-c.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CoA0SCdO.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/email-login.fns-CeXo0Vyf.js
/**
* Login email + password global.
* File ini diimpor klien (createServerFn). JANGAN import @/lib/db / auth/server
* secara statis — itu menarik `pg` ke browser (Buffer is not defined).
*/
function normalizeEmail(email) {
	return email.trim().toLowerCase();
}
async function getSql() {
	const { getSql } = await import("./db-B_EHNfBX.mjs").then((n) => n.t).then((n) => n.t);
	return getSql();
}
async function isEmailRegisteredForLogin(email) {
	const e = normalizeEmail(email);
	if (!e) return false;
	if (isAdminEmail(e)) return true;
	try {
		return (await (await getSql())`
      select email from registered_emails
      where lower(email) = ${e}
      limit 1
    `).length > 0;
	} catch {
		return false;
	}
}
var prepareEmailPasswordLogin = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("1f487e9c9cede741747264fb5ae46c96f8899a7e38a0c12e3151fb18d1cc14db"));
var listRegisteredEmails = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8699ae0985abd419f4866a4066a44803d2d5c30b9027544126564808f284a85c"));
var registerEmailByAdmin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("31edaab2b5b551879e400e5ad5285dd45ce02104c96e99d992569aedd91e7729"));
var removeRegisteredEmail = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("449bae36d81bb9fd74d588761f5eb723e5b9f183bf84e9a14ff51c40ad219028"));
//#endregion
export { removeRegisteredEmail as a, registerEmailByAdmin as i, listRegisteredEmails as n, prepareEmailPasswordLogin as r, isEmailRegisteredForLogin as t };
