# PostgreSQL Query Node

## Overview
Securely executes raw SQL statements across an external remote PostgreSQL database instance. Returns the result set arrays.

## Configuration
- **SQL Query**: The SQL statement strictly mapping to PostgreSQL dialects. Handlebars interpolation `{{input.val}}` merges data context directly into the text. BEWARE of SQL injection when interpolating external inputs - always sanitize upstream or convert to strict type maps if untrusted.

## Outputs
- **Rows**: The raw Array of objects returned by `SELECT` clauses.
- **RowCount**: An integer representing affected rows during `UPDATE`, `DELETE`, or returned rows.
