# Worked example: Aswathy Customers

- In: [`aswathy-customers.entity.json`](aswathy-customers.entity.json) (entity registration plus columns).
- Run: `node Procedure/EntityManagerAgent/scripts/entity-to-form.mjs --entity aswathy-customers.entity.json --edit-form-id 31001 --write --out .`
- Out: [`aswathy_customers.edit.form.json`](aswathy_customers.edit.form.json) and [`aswathy_customers.search.form.json`](aswathy_customers.search.form.json). The form ID 31001 is only an illustration; use the real ID returned by Form Studio.

Expected widget listing after the run (App Studio, Form widget, "Which form?"):

| Form title | Code | Use as widget |
|---|---|---|
| Aswathy Customers - Search | `aswathy_customers_search_results_v1` | Form widget, mode `view` (search, add, edit, delete) |
| Aswathy Customers - Edit | `aswathy_customers_edit_v1` | opened by the Search form; not placed on its own |

Edit-form controls: AswathyCustomerID (hidden key), CustomerName (text, required), Email (email), Phone (tel), Notes (textarea),
IsActive (checkbox), JoinedOn (date), CreditLimit (number). Standard columns (Deleted, CreatedOn, TenantID) are omitted.
