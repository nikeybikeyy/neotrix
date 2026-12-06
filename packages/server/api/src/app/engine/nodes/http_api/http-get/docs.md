# HTTP GET Request Node

## Overview
Send HTTP requested using the standard `GET` protocol to external APIs. Automatic JSON parsing is supported.

## Configuration
- **URL**: The destination URL. You can merge dynamic data from incoming records using Handlebars syntax `{{input.someProperty}}`.
- **Auth Method**: If your API requires auth, select Bearer, Basic, or API Key. Your workflow context will securely inject the active credential without exposing it.
- **Fail on HTTP Error**: When checked, 400s and 500s throw a hard error routing to the nearest `try/catch` wrapper. If unchecked, the node successfully outputs the error body and code.

## SSRF Security Restrictions
To prevent server-side request forgery (SSRF), internal IP scans are blocked. You cannot issue `localhost`, `127.0.0.1`, `10.x`, or `.internal` queries.
