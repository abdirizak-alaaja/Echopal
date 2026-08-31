import { initializeApp } from "firebase/app";
import { getDatabase , remove   ,serverTimestamp , ref , set , onChildAdded , onValue , get , child , orderByChild, update} from "firebase/database";


export const config = {
    apiKey: "AIzaSyCl512gU4yx2Tb4-e0scq-_gw_3owzXJxk",
    authDomain: "echopal.firebaseapp.com",
    projectId: "echopal",
    storageBucket: "echopal.appspot.com",
    messagingSenderId: "581263441505",
    appId: "1:581263441505:web:708c1d8ba133ffdd373420"
  };


  const app = initializeApp(config);
export const database = getDatabase(app);



export const JoinUserToRoom = (photo , userID , name , RoomID, role = 'user') => {

  const location = JSON.parse(localStorage.getItem('location'))


  const messagesRef = ref(database, `Rooms/${RoomID}/users/${userID}` );
  set(messagesRef, {
    name : name,
    uid : userID,
    photo:photo,
    role: role,
    muted:true,
    timestamp: serverTimestamp(),
    city: location.City,
    country:location.Country
  }).then(() => {
    //
  }).catch((error) => {
    console.error('Error storing message:', error);
  });
};
export const setMicState = (userID, RoomID, mic) => {
  const userRef = ref(database, `Rooms/${RoomID}/users/${userID}`);
  update(userRef, {
    muted: mic
  }).then(() => {
    //
  }).catch((error) => {
    console.error('Error updating mic state:', error);
  });
};


export const CreateNewRoom = (Roomtitle , user, isPrivate = false) => {
    const messagesRef = ref(database, `Rooms/${user.uid}/` );

    set(messagesRef, {
        title : Roomtitle,
        timestamp : serverTimestamp() ,
        creator:user.displayName,
        userPhoto:user.photoURL,
        ownerId: user.uid,
        private: !!isPrivate
    }).then(() => {
      //
    }).catch((error) => {
      console.error('Error storing message:', error);
    }).finally(()=>{
    })
  };


// Determines whether a user may enter a room right now. A user is blocked
// either because they were kicked (banned) or because the room is private
// and they haven't been approved (invited) yet - in both cases they can
// send a join request that the room owner approves or denies.
export const CanJoinRoom = async (RoomID, userID) => {
  const roomRef = ref(database, `Rooms/${RoomID}`);

  try {
    const snapshot = await get(roomRef);
    if (!snapshot.exists()) {
      return { allowed: false, reason: 'not-found' };
    }

    const room = snapshot.val();
    const hasPendingRequest = !!(room.requests && room.requests[userID]);

    if (room.banned && room.banned[userID]) {
      return { allowed: false, reason: 'banned', hasPendingRequest };
    }

    if (room.private && room.ownerId !== userID && !(room.invited && room.invited[userID])) {
      return { allowed: false, reason: 'private', hasPendingRequest };
    }

    return { allowed: true };
  } catch (error) {
    console.error('Error checking room access:', error);
    return { allowed: false, reason: 'error' };
  }
};


export const KickUserFromRoom = (RoomID, targetUid, targetData = {}) => {
  const updates = {};
  updates[`Rooms/${RoomID}/users/${targetUid}`] = null;
  updates[`Rooms/${RoomID}/requests/${targetUid}`] = null;
  updates[`Rooms/${RoomID}/banned/${targetUid}`] = {
    name: targetData.name || null,
    photo: targetData.photo || null,
    uid: targetUid,
    timestamp: serverTimestamp()
  };

  return update(ref(database), updates).catch((error) => {
    console.error('Error kicking user:', error);
  });
};


// Used both for a first-time request to enter a private room and for a
// kicked user asking to come back - the owner approves/denies either way.
export const RequestToJoinRoom = (RoomID, userID, name, photo) => {
  const requestRef = ref(database, `Rooms/${RoomID}/requests/${userID}`);
  return set(requestRef, {
    name,
    photo,
    uid: userID,
    timestamp: serverTimestamp()
  }).catch((error) => {
    console.error('Error requesting to join room:', error);
  });
};


export const ApproveJoinRequest = (RoomID, userID) => {
  const updates = {};
  updates[`Rooms/${RoomID}/invited/${userID}`] = true;
  updates[`Rooms/${RoomID}/banned/${userID}`] = null;
  updates[`Rooms/${RoomID}/requests/${userID}`] = null;

  return update(ref(database), updates).catch((error) => {
    console.error('Error approving join request:', error);
  });
};


export const DenyJoinRequest = (RoomID, userID) => {
  const requestRef = ref(database, `Rooms/${RoomID}/requests/${userID}`);
  return remove(requestRef).catch((error) => {
    console.error('Error denying join request:', error);
  });
};


export const SetUserRole = (RoomID, userID, role) => {
  const userRef = ref(database, `Rooms/${RoomID}/users/${userID}`);
  return update(userRef, { role }).catch((error) => {
    console.error('Error updating user role:', error);
  });
};

  
export const CloseRoom=(RoomID)=>{
  const userRef = ref(database, `Rooms/${RoomID}`);
    
  remove(userRef).then(() => {
    console.log('User removed successfully');
  }).catch((error) => {
    console.error('Error removing user:', error);
  });

}



export const CheckAndCloseRoom = (RoomID) => {
  const usersRef = ref(database, `Rooms/${RoomID}/users`);
  
  get(usersRef).then((snapshot) => {
    if (!snapshot.exists()) {
      // No users in the room, close it
      CloseRoom(RoomID);
    } else {
      console.log('Users are still in the room, not closing.');
    }
  }).catch((error) => {
    console.error('Error checking users:', error);
  });
};



export const RemoveUserFromRoom = (userID, RoomID) => {
    const userRef = ref(database, `Rooms/${RoomID}/users/${userID}`);
    
    remove(userRef).then(() => {
      console.log('User removed successfully');
    }).catch((error) => {
      console.error('Error removing user:', error);
    });
  };





  export const getRoomTitle = async (roomId) => {
    const roomRef = ref(database, `Rooms/${roomId}`);
    
    try {
      const snapshot = await get(roomRef);
      if (snapshot.exists()) {
        return snapshot.val().title;
      } else {
        throw new Error('Room not found');
      }
    } catch (error) {
      console.error('Error fetching room title:', error);
      return null;
    }
  };






// export const getAllMessages = () => {
//   const db = getDatabase();
//   const messagesRef = ref(db, 'messages');

//   return get(messagesRef)
//     .then((snapshot) => {
//       const messagesArray = [];
      
//       if (snapshot.exists()) {
//         snapshot.forEach((childSnapshot) => {
//           const messageData = childSnapshot.val();
//           messagesArray.push({ id: childSnapshot.key, ...messageData });
//         });

//         // Sort messages by timestamp in descending order (most recent first)
//         messagesArray.sort((a, b) => b.timestamp - a.timestamp);
//       }

//       return messagesArray;
//     })
//     .catch((error) => {
//       console.error('Error getting messages:', error);
//       return []; // Return an empty array in case of an error
//     });
// };



// Usage example