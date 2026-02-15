import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc, 
  setDoc,
  doc, 
  query, 
  where, 
  updateDoc, 
  deleteDoc 
} from "firebase/firestore";
import { db } from "./config";

/**
 * PEOPLE OPERATIONS
 */

export const addPerson = async (personData, treeId, ownerId) => {
  try {
    const data = { ...personData, tree_id: treeId, owner_id: ownerId };
    const docRef = await addDoc(collection(db, "people"), data);
    
    // Auto-create birth milestone if birth date exists
    if (personData.birth_date) {
      // We don't await this to keep UI responsive, just log error if fails
      createBirthMilestone(docRef.id, personData.birth_date, treeId, ownerId)
        .catch(err => console.error("Failed to create birth milestone:", err));
    }

    return { id: docRef.id, ...data };
  } catch (e) {
    console.error("Error adding person: ", e);
    throw e;
  }
};

export const updatePerson = async (personId, data) => {
  try {
    const docRef = doc(db, "people", personId);
    await updateDoc(docRef, data);
    return { id: personId, ...data };
  } catch (e) {
    console.error("Error updating person: ", e);
    throw e;
  }
};

export const getAllPeople = async () => {
  const querySnapshot = await getDocs(collection(db, "people"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * RELATIONSHIPS OPERATIONS
 */

export const RELATIONSHIP_TYPES = {
  MARRIED: 'MARRIED',
  FIANCE: 'FIANCE',
  DATING: 'DATING'
};

export const addPartner = async (person1Id, person2Id, treeId, ownerId, type) => {
  try {
    // Check if valid type
    if (!Object.values(RELATIONSHIP_TYPES).includes(type)) {
      throw new Error("Invalid relationship type");
    }

    const relData = {
      person1_id: person1Id,
      person2_id: person2Id,
      type: type,
      tree_id: treeId,
      owner_id: ownerId,
      created_at: new Date().toISOString()
    };
    
    // Create the relationship document
    const docRef = await addDoc(collection(db, "relationships"), relData);
    return { id: docRef.id, ...relData };
  } catch (e) {
    console.error("Error adding partner: ", e);
    throw e;
  }
};

export const getPartner = async (personId, treeId) => {
  try {
    const relationshipsRef = collection(db, "relationships");
    
    // Query where person is person1_id
    const q1 = query(
      relationshipsRef, 
      where("person1_id", "==", personId),
      where("tree_id", "==", treeId),
      where("type", "in", Object.values(RELATIONSHIP_TYPES))
    );
    
    // Query where person is person2_id
    const q2 = query(
      relationshipsRef, 
      where("person2_id", "==", personId),
      where("tree_id", "==", treeId),
      where("type", "in", Object.values(RELATIONSHIP_TYPES))
    );

    const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);
    
    // Combine results (should be 0 or 1 usually)
    const partners = [
      ...snap1.docs.map(doc => ({ id: doc.id, ...doc.data(), partnerId: doc.data().person2_id })),
      ...snap2.docs.map(doc => ({ id: doc.id, ...doc.data(), partnerId: doc.data().person1_id }))
    ];

    return partners[0] || null;
  } catch (e) {
    console.error("Error fetching partner: ", e);
    return null;
  }
};

export const addRelationship = async (parentId, childId, treeId, ownerId, type = "BIOLOGICAL") => {
  try {
    const relData = {
      parent_id: parentId,
      child_id: childId,
      type: type,
      tree_id: treeId,
      owner_id: ownerId
    };
    const docRef = await addDoc(collection(db, "relationships"), relData);
    return { id: docRef.id, ...relData };
  } catch (e) {
    console.error("Error adding relationship: ", e);
    throw e;
  }
};

export const getRelationshipsByParent = async (parentId) => {
  const q = query(collection(db, "relationships"), where("parent_id", "==", parentId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * ACHIEVEMENTS OPERATIONS
 */

export const addAchievement = async (achievementData, treeId, ownerId) => {
  try {
    const data = { ...achievementData, tree_id: treeId, owner_id: ownerId };
    const docRef = await addDoc(collection(db, "achievements"), data);
    return { id: docRef.id, ...data };
  } catch (e) {
    console.error("Error adding achievement: ", e);
    throw e;
  }
};

export const getAchievementsByPerson = async (personId) => {
  const q = query(collection(db, "achievements"), where("person_id", "==", personId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
/**
 * USER INITIALIZATION
 */

export const setupUserTree = async (user) => {
  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const userData = userSnap.data();
      
      // Verification: Check if root_person_id actually exists
      if (userData.root_person_id) {
        const personRef = doc(db, "people", userData.root_person_id);
        const personSnap = await getDoc(personRef);
        
        if (!personSnap.exists()) {
          console.warn("⚠️ User root profile not found, likely deleted. Nullifying reference.");
          const updatedData = { ...userData, root_person_id: null };
          await updateDoc(userRef, { root_person_id: null });
          return updatedData;
        }
      }
      
      return userData;
    }

    // 1. Check for pending invitations by email
    const peopleRef = collection(db, "people");
    const inviteQuery = query(
      peopleRef, 
      where("invite_email", "==", user.email),
      where("invite_status", "==", "PENDING")
    );
    const inviteSnap = await getDocs(inviteQuery);

    if (!inviteSnap.empty) {
      // User was invited! Claim the node.
      const personDoc = inviteSnap.docs[0];
      const personId = personDoc.id;
      const personData = personDoc.data();
      const treeId = personData.tree_id;

      // a. Update the person node (transfer ownership)
      await updateDoc(doc(db, "people", personId), {
        owner_id: user.uid,
        invite_status: "CLAIMED",
        profile_image_url: user.photoURL || personData.profile_image_url || "",
        name: user.displayName || personData.name
      });

      // b. Add user as collaborator to the tree
      const treeRef = doc(db, "trees", treeId);
      const { arrayUnion } = await import("firebase/firestore");
      await updateDoc(treeRef, {
        collaborators: arrayUnion(user.uid)
      });

      // c. Create the user record
      const userData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName,
        photo_url: user.photoURL,
        root_person_id: personId,
        current_tree_id: treeId,
        trees: [treeId]
      };
      await setDoc(userRef, userData);
      return userData;
    }

    // 2. No invitation? Create just the user doc. 
    // root_person_id and current_tree_id will be null, triggering onboarding in UI
    const userData = {
      uid: user.uid,
      email: user.email,
      name: user.displayName,
      photo_url: user.photoURL,
      root_person_id: null,
      current_tree_id: null,
      trees: []
    };
    await setDoc(userRef, userData);
    return userData;
  } catch (e) {
    console.error("Error setting up user tree: ", e);
    throw e;
  }
};

/**
 * MANUAL ONBOARDING: Create first tree and node
 */
export const createInitialTree = async (user, profileData) => {
  try {
    // 1. Create a new Tree document
    const treeData = {
      name: `Árvore de ${profileData.name || user.displayName || 'Família'}`,
      created_at: new Date().toISOString(),
      collaborators: [user.uid],
      owner_id: user.uid
    };
    const treeRef = await addDoc(collection(db, "trees"), treeData);
    const treeId = treeRef.id;

    // 2. Create the person document
    const personData = {
      name: profileData.name,
      birth_date: profileData.birthDate || "",
      bio: profileData.bio || "Eu",
      profile_image_url: user.photoURL || "",
      email: user.email,
      tree_id: treeId,
      owner_id: user.uid,
      invite_status: "CLAIMED"
    };
    const personRef = await addDoc(collection(db, "people"), personData);
    const personId = personRef.id;

    // 3. Update the user document
    const userRef = doc(db, "users", user.uid);
    const updateData = {
      root_person_id: personId,
      current_tree_id: treeId,
      trees: [treeId]
    };
    await updateDoc(userRef, updateData);

    return { ...user, ...updateData };
  } catch (e) {
    console.error("Error creating initial tree: ", e);
    throw e;
  }
};

/**
 * Create a profile for an existing tree (e.g. after deletion)
 */
export const createProfileInExistingTree = async (user, profileData, treeId) => {
  try {
    if (!treeId) throw new Error("treeId is required");

    // 1. Create the person document
    const personData = {
      name: profileData.name,
      birth_date: profileData.birthDate || "",
      bio: profileData.bio || "Eu",
      profile_image_url: user.photo_url || user.photoURL || "",
      email: user.email,
      tree_id: treeId,
      owner_id: user.uid,
      invite_status: "CLAIMED"
    };
    const personRef = await addDoc(collection(db, "people"), personData);
    const personId = personRef.id;

    // 2. Update the user document
    const userRef = doc(db, "users", user.uid);
    const updateData = {
      root_person_id: personId
    };
    await updateDoc(userRef, updateData);

    return { ...user, ...updateData };
  } catch (e) {
    console.error("Error creating profile in existing tree: ", e);
    throw e;
  }
};

/**
 * MILESTONE OPERATIONS
 */

export const addMilestone = async (personId, milestoneData, treeId, ownerId) => {
  try {
    const data = {
      ...milestoneData,
      tree_id: treeId,
      owner_id: ownerId,
      created_at: new Date().toISOString()
    };
    // Milestones are stored as a subcollection of the person
    const docRef = await addDoc(collection(db, "people", personId, "milestones"), data);
    return { id: docRef.id, ...data };
  } catch (e) {
    console.error("Error adding milestone: ", e);
    throw e;
  }
};

export const updateMilestone = async (personId, milestoneId, milestoneData) => {
  try {
    const docRef = doc(db, "people", personId, "milestones", milestoneId);
    await updateDoc(docRef, milestoneData);
    return { id: milestoneId, ...milestoneData };
  } catch (e) {
    console.error("Error updating milestone: ", e);
    throw e;
  }
};

export const getMilestonesByPerson = async (personId, treeId) => {
  try {
    const milestonesRef = collection(db, "people", personId, "milestones");
    let q;
    
    if (treeId) {
      q = query(milestonesRef, where("tree_id", "==", treeId));
    } else {
      q = milestonesRef;
    }
    
    const querySnapshot = await getDocs(q);
    const milestones = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Sort manually since we might not have a composite index yet
    return milestones.sort((a, b) => {
      // Handle date strings like "YYYY-MM-DD"
      return new Date(a.date) - new Date(b.date);
    });
  } catch (e) {
    console.error("Error fetching milestones: ", e);
    return [];
  }
};

export const deleteMilestone = async (personId, milestoneId) => {
  try {
    await deleteDoc(doc(db, "people", personId, "milestones", milestoneId));
    return true;
  } catch (e) {
    console.error("Error deleting milestone: ", e);
    throw e;
  }
};

export const createBirthMilestone = async (personId, birthDate, treeId, ownerId) => {
  if (!birthDate) return null;
  
  
  return addMilestone(personId, {
    title: "Nascimento",
    date: birthDate,
    description: "Chegada ao mundo!",
    emoji: "👶",
    type: "birth",
    isSystem: true // Mark as system milestone (but editable)
  }, treeId, ownerId);
};

export const getTreeMilestones = async (treeId) => {
  try {
    const { collectionGroup } = await import("firebase/firestore");
    const milestonesQuery = query(
      collectionGroup(db, 'milestones'),
      where('tree_id', '==', treeId)
    );
    const querySnapshot = await getDocs(milestonesQuery);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data(),
      personId: doc.ref.parent.parent.id // Get the parent person ID
    }));
  } catch (e) {
    console.error("Error fetching tree milestones: ", e);
    return [];
  }
};

/**
 * OPTIMIZED FETCHING
 */

export const getTreeDataLite = async (treeId) => {
  try {
    const peopleQuery = query(
      collection(db, "people"), 
      where("tree_id", "==", treeId)
    );
    const relationshipsQuery = query(
      collection(db, "relationships"), 
      where("tree_id", "==", treeId)
    );

    const [peopleSnap, relSnap] = await Promise.all([
      getDocs(peopleQuery),
      getDocs(relationshipsQuery)
    ]);

    const people = peopleSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const relationships = relSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return { people, relationships };
  } catch (e) {
    console.error("Error fetching tree data lite:", e);
    throw e;
  }
};

export const getPersonDetails = async (personId) => {
  try {
    const personDocRef = doc(db, "people", personId);
    const personDoc = await getDoc(personDocRef);
    
    if (!personDoc.exists()) {
      throw new Error("Person not found");
    }

    const personData = personDoc.data();
    const milestones = await getMilestonesByPerson(personId, personData.tree_id);
    
    return {
      id: personDoc.id,
      ...personData,
      milestones
    };
  } catch (e) {
    console.error("Error fetching person details:", e);
    throw e;
  }
};

export const deletePerson = async (personId, treeId, userId) => {
  try {
    if (!treeId) throw new Error("treeId is required for deletion");

    const { writeBatch, query, collection, where, getDocs } = await import("firebase/firestore");
    const batch = writeBatch(db);

    // 1. Delete person document
    batch.delete(doc(db, "people", personId));

    // 2. Delete milestones
    const milestonesRef = collection(db, "people", personId, "milestones");
    const milestonesQuery = query(milestonesRef, where("tree_id", "==", treeId));
    const milestonesSnap = await getDocs(milestonesQuery);
    milestonesSnap.forEach((m) => {
      batch.delete(m.ref);
    });

    // 3. Delete relationships (Parent/Child)
    const relRef = collection(db, "relationships");
    const parentRelQuery = query(relRef, where("parent_id", "==", personId), where("tree_id", "==", treeId));
    const childRelQuery = query(relRef, where("child_id", "==", personId), where("tree_id", "==", treeId));
    
    // 4. Delete relationships (Partner)
    const p1RelQuery = query(relRef, where("person1_id", "==", personId), where("tree_id", "==", treeId));
    const p2RelQuery = query(relRef, where("person2_id", "==", personId), where("tree_id", "==", treeId));

    const [parentRelSnap, childRelSnap, p1RelSnap, p2RelSnap] = await Promise.all([
      getDocs(parentRelQuery),
      getDocs(childRelQuery),
      getDocs(p1RelQuery),
      getDocs(p2RelQuery)
    ]);

    parentRelSnap.forEach(r => batch.delete(r.ref));
    childRelSnap.forEach(r => batch.delete(r.ref));
    p1RelSnap.forEach(r => batch.delete(r.ref));
    p2RelSnap.forEach(r => batch.delete(r.ref));

    // 5. Special Fix: If deleting our own root profile, clear it in user record
    if (userId) {
      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists() && userSnap.data().root_person_id === personId) {
        batch.update(userRef, { root_person_id: null });
      }
    }

    // Commit batch
    await batch.commit();
    return true;
  } catch (e) {
    console.error("Error deleting person:", e);
    throw e;
  }
};
