import * as yup from "yup";
import { validateZoneName } from "./zone-edit";

/** Formik rules for any form that names a Zone. */
export const zoneNameSchema = yup.object({
	name: yup.string().test("zone-name", (value, context) => {
		const message = validateZoneName(value ?? "");
		return message ? context.createError({ message }) : true;
	}),
});
