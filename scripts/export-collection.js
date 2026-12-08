#!/usr/bin/env node

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
// You'll need to set GOOGLE_APPLICATION_CREDENTIALS environment variable
// or provide a service account key file
try {
  admin.initializeApp({
    credential: admin.credential.cert(require('/Users/cuthlehoop/orbit-ai-service-account.json')),
    projectId: 'hoop-audio-472016',
  });
} catch (error) {
  console.error('Error initializing Firebase Admin:', error.message);
  process.exit(1);
}

const db = admin.firestore();

async function exportCollection(collectionName, outputFile) {
  try {
    console.log(`Exporting collection: ${collectionName}`);

    const snapshot = await db.collection(collectionName).get();

    if (snapshot.empty) {
      console.log('No documents found in collection');
      return;
    }

    const documents = [];
    snapshot.forEach(doc => {
      documents.push({
        id: doc.id,
        data: doc.data()
      });
    });

    // Ensure output directory exists
    const outputDir = path.dirname(outputFile);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write to JSON file
    fs.writeFileSync(outputFile, JSON.stringify(documents, null, 2));

    console.log(`✅ Exported ${documents.length} documents to ${outputFile}`);
  } catch (error) {
    console.error('Error exporting collection:', error);
    process.exit(1);
  }
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 1) {
  console.log('Usage: node export-collection.js <collection-name> [output-file]');
  console.log('Example: node export-collection.js users ./exports/users.json');
  process.exit(1);
}

const collectionName = args[0];
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const outputFile = args[1] || `./exports/${collectionName}_${timestamp}.json`;

exportCollection(collectionName, outputFile)
  .then(() => {
    console.log('Export completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('Export failed:', error);
    process.exit(1);
  });