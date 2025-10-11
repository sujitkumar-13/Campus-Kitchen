# Backend seed helper

This folder contains a small Node.js seed script to insert the initial dataset into MongoDB.

Steps to run:

1. Open PowerShell and change to the backend folder:

   cd .\backend

2. Install dependencies:

   npm install

3. Provide a MongoDB connection string either by creating a `.env` file (copy `.env.example`) or by setting the `MONGODB_URI` environment variable.

4. Run the seed script:

   npm run seed

The script will clear the collections `studentTeams`, `menu`, `discordMentions`, and `savedStudents` and then insert the exported data.

Note: Deleting the frontend `initialData.ts` may break the frontend if it imports this file. Replace imports with API calls to fetch data from the backend where appropriate.
