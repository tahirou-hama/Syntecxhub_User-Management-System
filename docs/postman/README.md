# Nexora API Testing

This folder contains the Postman collection and test-run summary for the Nexora User Management API.

## Requirements

- Node.js and npm
- Nexora backend running locally
- MongoDB connection configured
- Postman CLI installed
- An active administrator account

## Run the collection

From the project root, execute:

```powershell
postman.cmd collection run ".\docs\postman\Nexora_User_Management_API.postman_collection.json" `
    --env-var "baseUrl=http://localhost:5000" `
    --env-var "adminEmail=YOUR_ADMIN_EMAIL" `
    --env-var "adminPassword=YOUR_ADMIN_PASSWORD" `
    --no-report-events
```

Replace the credential placeholders with your own administrator credentials. Never commit real passwords, tokens, or cookie files.

## Test coverage

The collection contains 21 requests covering:

- API health and database connectivity
- User registration and authentication
- Basic authentication and JSON login
- User CRUD operations
- Search, filtering, sorting, and pagination
- Invalid input and error handling
- Protected endpoint access
- Logout

## Latest recorded test run

- Requests executed: 21
- Test scripts: 21
- Assertions passed: 55
- Failures: 0
- Duration: 12.5 seconds

See the YAML collection-run summary in this folder for the recorded results.
