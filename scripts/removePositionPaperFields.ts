// @ts-nocheck
import * as admin from 'firebase-admin';

/**
 * One-time migration script: removePositionPaperFields.ts
 * Cleans up legacy position paper fields (positionPaperURL, paperStatus, positionPaperSubmitted, positionPaperFileUrl)
 * from delegates, applications, and allocations collections in Firestore.
 */
async function removePositionPaperFields() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  const db = admin.firestore();

  console.log('Starting migration: Removing legacy position paper fields across collections...');

  let updatedCount = 0;

  // 1. Clean delegates collection
  const delegatesSnap = await db.collection('delegates').get();
  for (const doc of delegatesSnap.docs) {
    const data = doc.data();
    if (data.positionPaperURL || data.paperStatus || data.positionPaperFileUrl) {
      await doc.ref.update({
        positionPaperURL: admin.firestore.FieldValue.delete(),
        paperStatus: admin.firestore.FieldValue.delete(),
        positionPaperFileUrl: admin.firestore.FieldValue.delete(),
      });
      updatedCount++;
    }
  }

  // 2. Clean applications collection
  const appsSnap = await db.collection('applications').get();
  for (const doc of appsSnap.docs) {
    const data = doc.data();
    if (data.positionPaperURL || data.paperStatus || data.positionPaperFileUrl) {
      await doc.ref.update({
        positionPaperURL: admin.firestore.FieldValue.delete(),
        paperStatus: admin.firestore.FieldValue.delete(),
        positionPaperFileUrl: admin.firestore.FieldValue.delete(),
      });
      updatedCount++;
    }
  }

  // 3. Clean allocations collection
  const allocsSnap = await db.collection('allocations').get();
  for (const doc of allocsSnap.docs) {
    const data = doc.data();
    if (data.positionPaperSubmitted !== undefined || data.positionPaperFileUrl) {
      await doc.ref.update({
        positionPaperSubmitted: admin.firestore.FieldValue.delete(),
        positionPaperFileUrl: admin.firestore.FieldValue.delete(),
      });
      updatedCount++;
    }
  }

  console.log(`Migration complete! Cleaned legacy position paper fields from ${updatedCount} document(s).`);
}

// Run migration if invoked directly
if (require.main === module) {
  removePositionPaperFields()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}

export { removePositionPaperFields };
