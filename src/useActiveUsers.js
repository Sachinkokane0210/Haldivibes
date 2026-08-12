import { useEffect, useState } from "react";
import { onDisconnect, onValue, push, ref, remove, set } from "firebase/database";
import { database } from "./firebase";

export function useActiveUsers() {
  const [activeUsers, setActiveUsers] = useState(0);

  useEffect(() => {
    const usersRef = ref(database, "haldi-active-users");
    const userRef = push(usersRef);
    let mounted = true;

    const startPresence = async () => {
      try {
        await onDisconnect(userRef).remove();
        await set(userRef, { connectedAt: Date.now() });
      } catch (error) {
        console.error("Presence error:", error);
      }
    };

    startPresence();

    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      const count = data ? Object.keys(data).length : 0;
      if (mounted) setActiveUsers(count);
    });

    return () => {
      mounted = false;
      unsubscribe();
      remove(userRef).catch(() => {});
    };
  }, []);

  return activeUsers;
}
