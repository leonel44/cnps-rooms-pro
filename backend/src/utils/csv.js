import { stringify } from "csv-stringify/sync";
export function toCSV(rows) { return stringify(rows, { header: true }); }
