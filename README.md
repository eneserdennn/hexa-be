# Logo Generation API

A serverless API for logo generation requests built with Firebase Functions and Firestore.

## Overview

This project implements a serverless architecture using Firebase Functions to handle logo generation requests. The system uses Firestore as the database and follows an asynchronous processing pattern.

## Architecture

The system consists of:

1. **HTTP Functions**: API endpoints that handle HTTP requests
2. **Firestore Triggers**: Functions that automatically run when database changes occur

## Features

- Create logo generation requests
- Check the status of requests
- Asynchronous processing of logo generation
- REST API interface

## API Endpoints

### Create a Logo Request

```
POST /createLogo
```

**Request Body**:
```json
{
  "prompt": "A modern logo for a technology company"
}
```

**Response**:
```json
{
  "success": true,
  "requestId": "GENERATED_ID",
  "message": "Logo request created successfully"
}
```

### Check Logo Request Status

```
GET /getLogoStatus?requestId=GENERATED_ID
```

**Response**:
```json
{
  "success": true,
  "requestId": "GENERATED_ID",
  "status": "done",
  "resultImageUrl": "https://example.com/logo.png",
  "createdAt": "2023-04-15T12:00:00.000Z",
  "completedAt": "2023-04-15T12:01:30.000Z"
}
```

## Development

### Prerequisites

- Node.js
- Firebase CLI
- Firebase account (for deployment)

### Local Development

1. Install dependencies:
```
cd functions && npm install && npm run build
```

2. Start Firebase emulators:
```
firebase emulators:start --only functions,firestore
```

3. Test the API using curl or Postman:
```
curl -X POST -H "Content-Type: application/json" -d '{"prompt":"Modern logo design"}' http://localhost:5001/PROJECT_ID/us-central1/createLogo
```

### Deployment

Deploy to Firebase:
```
firebase deploy --only functions
```

## How It Works

1. When a request is received by the `createLogo` function, it:
   - Validates the request
   - Creates a new document in Firestore with "processing" status
   - Returns a requestId to the client

2. The `processLogoRequest` trigger automatically:
   - Runs when a new document is created in the "logoRequests" collection
   - Processes the logo generation (simulated in this example)
   - Updates the document with results when complete

3. Clients can check status using the `getLogoStatus` function:
   - Looks up the document by requestId
   - Returns current status and results if available 